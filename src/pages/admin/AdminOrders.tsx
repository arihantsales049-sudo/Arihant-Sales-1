import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { inr } from '../../lib/qty';

const STATUSES = ['New', 'Confirmed', 'Processing', 'Ready for Dispatch', 'Dispatched', 'Completed', 'Cancelled'];

export default function AdminOrders() {
  const [ok, setOk] = useState<boolean | null>(null), [orders, setOrders] = useState<any[]>([]);
  const [q, setQ] = useState(''), [st, setSt] = useState(''), [from, setFrom] = useState('');

  const load = async () => {
    let r = supabase.from('orders').select('*, order_items(*), notification_logs(*)').order('created_at', { ascending: false }).limit(200);
    const s = q.replace(/[,()%*]/g, '').trim();
    if (s) r = r.or(`order_no.ilike.%${s}%,customer->>name.ilike.%${s}%,customer->>mobile.ilike.%${s}%`);
    if (st) r = r.eq('status', st);
    if (from) r = r.gte('created_at', from);
    const { data } = await r; setOrders(data ?? []);
  };
  // The UI check is only a convenience; Row Level Security is what actually protects the data.
  useEffect(() => { supabase.rpc('is_admin').then(({ data }) => { setOk(!!data); if (data) load(); }); }, []);

  const update = async (id: string, patch: object) => {
    const { error } = await supabase.from('orders').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) alert(error.message); else load();
  };

  const exportCsv = () => {
    const rows: any[][] = [['Order', 'Date', 'Status', 'Customer', 'Business', 'Mobile', 'GST No', 'SKU', 'Product', 'Qty', 'Price', 'Line total', 'GST %', 'Order total']];
    orders.forEach(o => o.order_items.forEach((i: any) => rows.push([o.order_no, o.created_at, o.status, o.customer.name, o.customer.business, o.customer.mobile, o.customer.gst, i.sku, i.name, i.qty, i.price, i.line_total, i.gst_rate, o.grand_total])));
    const text = rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'arihant-orders.csv'; a.click();
  };

  if (ok === null) return <p className="p-6">Checking access…</p>;
  if (!ok) return <p className="p-6">You are not authorised to view this page.</p>;
  const box = 'rounded border border-[#D8C7A3] bg-white p-2';
  return (
    <main className="mx-auto max-w-5xl space-y-3 p-4 text-[#3B2A20]">
      <h1 className="font-serif text-3xl">Wholesale Orders</h1>
      <div className="flex flex-wrap gap-2">
        <input className={box} placeholder="Order ID, name or mobile" value={q} onChange={e => setQ(e.target.value)} />
        <select className={box} value={st} onChange={e => setSt(e.target.value)}><option value="">All statuses</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
        <input className={box} type="date" value={from} onChange={e => setFrom(e.target.value)} />
        <button className="rounded bg-[#C9A96E] px-4 font-semibold" onClick={load}>Search</button>
        <button className="rounded border border-[#C9A96E] px-4" onClick={exportCsv}>Export CSV</button>
      </div>
      {orders.map(o => (
        <details key={o.id} className="rounded-lg border border-[#D8C7A3] bg-[#FBF8F1] p-3">
          <summary className="cursor-pointer"><b>{o.order_no}</b> · {o.customer.name} · {o.customer.mobile} · {inr(o.grand_total)} · {o.status}</summary>
          <div className="mt-3 space-y-2 text-sm">
            <p>{o.customer.contact} · {o.customer.business} · WhatsApp {o.customer.whatsapp} · GST {o.customer.gst || 'none'}<br />
              {o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pin}<br />{o.customer.email} {o.customer.notes && `· Note: ${o.customer.notes}`}</p>
            <ul>{o.order_items.map((i: any) => <li key={i.id}>{i.sku} · {i.name} × {i.qty} @ {inr(i.price)} = {inr(i.line_total)}</li>)}</ul>
            <p>Subtotal {inr(o.subtotal)} · GST {inr(o.gst_total)} · <b>Total {inr(o.grand_total)}</b></p>
            <p>Notifications: {o.notification_logs.length ? o.notification_logs.map((n: any) => `${n.channel} ${n.status}`).join(', ') : 'none recorded'}</p>
            <div className="flex flex-wrap gap-2">
              <button className="rounded bg-[#C9A96E] px-3 py-1" onClick={() => update(o.id, { status: 'Confirmed' })}>Confirm</button>
              <button className="rounded border border-red-700 px-3 py-1 text-red-700" onClick={() => confirm('Reject this order? Stock will be returned.') && update(o.id, { status: 'Cancelled' })}>Reject</button>
              <select className={box} value={o.status} onChange={e => update(o.id, { status: e.target.value })}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
            </div>
            <textarea className={`${box} w-full`} rows={2} placeholder="Internal notes (not shown to customer)" defaultValue={o.admin_notes ?? ''}
              onBlur={e => e.target.value !== (o.admin_notes ?? '') && update(o.id, { admin_notes: e.target.value })} />
          </div>
        </details>))}
      {!orders.length && <p>No orders found.</p>}
    </main>);
}
