// Emails the business (and the customer, if they gave an email) after the order is saved.
// Secrets: RESEND_API_KEY, MAIL_FROM, BUSINESS_EMAIL  (supabase secrets set ...)
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const url = Deno.env.get('SUPABASE_URL')!;
  const asUser = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
  const { order_id } = await req.json();
  const { data: o } = await asUser.from('orders').select('*, order_items(*)').eq('id', order_id).maybeSingle(); // RLS: caller must own it
  if (!o) return json({ error: 'Order not found' }, 404);
  const db = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const c = o.customer;
  const rows = o.order_items.map((i: any) => `<tr><td>${esc(i.sku)}</td><td>${esc(i.name)}</td><td>${i.qty}</td><td>₹${i.price}</td><td>₹${i.line_total}</td></tr>`).join('');
  const html = `<h2>Wholesale Order ${esc(o.order_no)}</h2>
<p>${esc(c.name)} / ${esc(c.business)}<br>Mobile ${esc(c.mobile)} · WhatsApp ${esc(c.whatsapp)}<br>
${esc(c.address)}, ${esc(c.city)}, ${esc(c.state)} ${esc(c.pin)}<br>GST: ${esc(c.gst || 'not provided')}</p>
<table border="1" cellpadding="6" cellspacing="0"><tr><th>SKU</th><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr>${rows}</table>
<p>Subtotal ₹${o.subtotal} · GST ₹${o.gst_total} · <b>Grand total ₹${o.grand_total}</b><br>
${new Date(o.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>`;
  const jobs: [string, string, string][] = [['email_business', Deno.env.get('BUSINESS_EMAIL')!, `New Wholesale Order – ARIHANT SALES – ${o.order_no}`]];
  if (c.email) jobs.push(['email_customer', c.email, `Order received – ARIHANT SALES – ${o.order_no}`]);
  const result: Record<string, string> = {};
  for (const [channel, to, subject] of jobs) {
    const { count } = await db.from('notification_logs').select('*', { count: 'exact', head: true }).eq('order_id', o.id).eq('channel', channel).eq('status', 'sent');
    if (count) { result[channel] = 'already sent'; continue; }
    let status = 'failed', error: string | null = null;
    try {
      const r = await fetch('https://api.resend.com/emails', { method: 'POST',
        headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: Deno.env.get('MAIL_FROM'), to, subject, html }) });
      if (r.ok) status = 'sent'; else error = await r.text();
    } catch (e) { error = String(e); }
    await db.from('notification_logs').insert({ order_id: o.id, channel, status, error });
    result[channel] = status;
  }
  return json(result);
});
