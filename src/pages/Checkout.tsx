import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useCart } from '../lib/cart';
import { Product, qtyError, step, inr } from '../lib/qty';

const FIELDS: [string, string, boolean][] = [
  ['name', 'Customer / Business Name', true], ['contact', 'Contact Person', true], ['mobile', 'Mobile Number', true],
  ['whatsapp', 'WhatsApp Number', true], ['business', 'Shop / Business Name', true], ['gst', 'GST Number', false],
  ['address', 'Full Business Address', true], ['city', 'City', true], ['state', 'State', true], ['pin', 'PIN Code', true],
  ['email', 'Email Address', false], ['notes', 'Additional Notes', false]];
const PHONE = /^[6-9]\d{9}$/;
const RULES: Record<string, [RegExp, string]> = {
  mobile: [PHONE, 'Enter a valid 10-digit mobile number'], whatsapp: [PHONE, 'Enter a valid 10-digit WhatsApp number'],
  pin: [/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'],
  gst: [/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Enter a valid 15-character GSTIN'],
  email: [/^\S+@\S+\.\S+$/, 'Enter a valid email address']};

export default function Checkout() {
  const { lines, setQty, remove, clear } = useCart(); const nav = useNavigate();
  const [fresh, setFresh] = useState<Record<string, Product>>({}), [ready, setReady] = useState(false);
  const [f, setF] = useState<Record<string, string>>({}), [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false), [fail, setFail] = useState('');

  useEffect(() => { (async () => {
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return nav('/login?next=/checkout');
    setF(x => ({ ...x, mobile: (s.session!.user.phone ?? '').slice(-10) }));
    const { data } = await supabase.from('products').select('*').in('id', lines.map(l => l.product.id));
    setFresh(Object.fromEntries((data ?? []).map(p => [p.id, p as Product]))); setReady(true);
  })(); }, []);

  // Re-check against live database values; the server checks again on submit.
  const view = lines.map(l => { const live = fresh[l.product.id]; const p = live ?? l.product;
    return { p, qty: l.qty, gone: ready && !live, err: qtyError(p, l.qty), changed: !!live && live.price !== l.product.price }; });
  const sub = view.reduce((a, v) => a + v.p.price * v.qty, 0);
  const gst = view.reduce((a, v) => a + Math.round(v.p.price * v.qty * v.p.gst_rate) / 100, 0);
  const blocked = !view.length || view.some(v => v.gone || v.err);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return;
    const c = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()])); c.gst = (c.gst ?? '').toUpperCase();
    const er: Record<string, string> = {};
    FIELDS.forEach(([k, , req]) => { const v = c[k] ?? '';
      if (req && !v) er[k] = 'Required'; else if (v && RULES[k] && !RULES[k][0].test(v)) er[k] = RULES[k][1]; });
    setErrs(er); if (Object.keys(er).length || blocked) return;
    setBusy(true); setFail('');
    let key = sessionStorage.getItem('order-key');
    if (!key) { key = crypto.randomUUID(); sessionStorage.setItem('order-key', key); }
    const { data, error } = await supabase.rpc('place_order', { p_key: key, p_customer: c, p_items: lines.map(l => ({ product_id: l.product.id, qty: l.qty })) });
    if (error) { setFail(error.message); setBusy(false); return; }   // cart is kept
    clear(); sessionStorage.removeItem('order-key');                  // only after the database confirmed
    supabase.functions.invoke('notify-order', { body: { order_id: data.id } }).catch(() => {});
    nav(`/orders?new=${data.order_no}`);
  };

  return (
    <main className="mx-auto max-w-4xl p-4 text-[#3B2A20]">
      <h1 className="font-serif text-3xl">Wholesale Order Enquiry</h1>
      {!lines.length && <p className="mt-4">Your cart is empty.</p>}
      <section className="mt-6 space-y-3">
        {view.map(({ p, qty, gone, err, changed }) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-[#D8C7A3] bg-[#FBF8F1] p-3">
            <img src={p.images?.[0]} alt={p.name} className="h-16 w-16 rounded object-cover" />
            <div className="min-w-40 flex-1 text-sm"><b>{p.name}</b>
              <div>{p.sku} · {inr(p.price)} · MOQ {p.moq}, multiples of {p.order_multiple}</div>
              {changed && <div className="text-amber-700">Price is now {inr(p.price)}</div>}
              {gone && <div className="text-red-700">No longer available. Remove it to continue.</div>}
              {err && !gone && <div className="text-red-700">{err}</div>}</div>
            <button type="button" className="h-9 w-9 rounded border" onClick={() => setQty(p.id, step(p, qty, -1))} aria-label="Decrease">−</button>
            <span className="w-10 text-center">{qty}</span>
            <button type="button" className="h-9 w-9 rounded border" onClick={() => setQty(p.id, step(p, qty, 1))} aria-label="Increase">+</button>
            <b className="w-24 text-right">{inr(p.price * qty)}</b>
            <button type="button" onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`}>✕</button>
          </div>))}
      </section>
      <div className="mt-4 text-right">
        <p>Subtotal {inr(sub)}</p><p>GST {inr(gst)}</p><p className="text-xl font-semibold">Grand total {inr(sub + gst)}</p>
        <p className="text-xs">Wholesale prices are exclusive of GST wherever applicable. Applicable taxes will be calculated separately.</p>
      </div>
      <form onSubmit={submit} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
        {FIELDS.map(([k, label, req]) => {
          const wide = k === 'address' || k === 'notes';
          const common = { value: f[k] ?? '', onChange: (e: any) => setF({ ...f, [k]: e.target.value }), className: 'mt-1 w-full rounded border border-[#D8C7A3] bg-white p-2' };
          return (
            <label key={k} className={wide ? 'sm:col-span-2' : ''}>
              <span className="text-sm">{label}{req && <b className="text-red-700"> *</b>}</span>
              {wide ? <textarea rows={3} {...common} /> : <input {...common} />}
              {errs[k] && <span className="block text-xs text-red-700">{errs[k]}</span>}
            </label>);
        })}
        {fail && <p className="text-red-700 sm:col-span-2">{fail}</p>}
        <button disabled={busy || blocked} className="rounded bg-[#C9A96E] py-3 font-semibold uppercase tracking-wider text-[#1a1208] disabled:opacity-50 sm:col-span-2">
          {busy ? 'Submitting…' : 'SUBMIT WHOLESALE ORDER'}</button>
      </form>
    </main>);
              }
