import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useCart } from '../lib/cart';
import { Product, qtyError, minQty, inr } from '../lib/qty';

const STEPS = ['New', 'Confirmed', 'Processing', 'Ready for Dispatch', 'Dispatched', 'Completed'];
const waLink = (o: any, to: string) => `https://wa.me/${to}?text=` + encodeURIComponent([
  `New Wholesale Order ${o.order_no}`, `${o.customer.name} / ${o.customer.business}`, `Mobile: ${o.customer.mobile}`,
  ...o.order_items.map((i: any) => `${i.sku} x ${i.qty} = ${inr(i.line_total)}`), `Grand Total: ${inr(o.grand_total)}`].join('\n'));

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]); const [sp] = useSearchParams(); const nav = useNavigate();
  const add = useCart(s => s.add); const justPlaced = sp.get('new');

  useEffect(() => { supabase.auth.getSession().then(async ({ data }) => {
    if (!data.session) return nav('/login?next=/orders');
    const r = await supabase.from('orders').select('*, order_items(*)').eq('user_id', data.session.user.id).order('created_at', { ascending: false });
    setOrders(r.data ?? []); }); }, []);

  const reorder = async (o: any) => {
    const { data } = await supabase.from('products').select('*').in('id', o.order_items.map((i: any) => i.product_id));
    ((data ?? []) as Product[]).forEach(p => { const q = o.order_items.find((i: any) => i.product_id === p.id).qty; add(p, qtyError(p, q) ? minQty(p) : q); });
    nav('/checkout');
  };

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4 text-[#3B2A20]">
      <h1 className="font-serif text-3xl">My Orders</h1>
      {orders.map(o => { const idx = STEPS.indexOf(o.status); return (
        <article key={o.id} className="rounded-lg border border-[#D8C7A3] bg-[#FBF8F1] p-4">
          {o.order_no === justPlaced && (
            <div className="mb-3 rounded bg-[#C9A96E]/25 p-3">
              <b>Thank You! Your Wholesale Order Has Been Submitted Successfully.</b>
              <div className="mt-2 flex flex-wrap gap-4 text-sm underline">
                {[['8824278170', '918824278170'], ['9461120692', '919461120692']].map(([label, to]) =>
                  <a key={to} href={waLink(o, to)} target="_blank" rel="noreferrer">WhatsApp {label}</a>)}
              </div>
            </div>)}
          <div className="flex justify-between"><b>{o.order_no}</b><span>{new Date(o.created_at).toLocaleDateString('en-IN')}</span></div>
          {o.status === 'Cancelled' ? <p className="my-2 text-red-700">Cancelled</p> :
            <ol className="my-3 flex gap-1 text-xs">{STEPS.map((s, i) =>
              <li key={s} className={`flex-1 border-t-4 pt-1 ${i <= idx ? 'border-[#C9A96E] font-semibold' : 'border-[#e6dcc6]'}`}>{s}</li>)}</ol>}
          <ul className="text-sm">{o.order_items.map((i: any) => <li key={i.id}>{i.sku} · {i.name} × {i.qty} = {inr(i.line_total)}</li>)}</ul>
          <p className="mt-2 text-sm">Subtotal {inr(o.subtotal)} · GST {inr(o.gst_total)} · <b>Total {inr(o.grand_total)}</b></p>
          <button onClick={() => reorder(o)} className="mt-2 text-sm underline">Reorder these products</button>
        </article>); })}
      {!orders.length && <p>No orders yet.</p>}
    </main>);
}
