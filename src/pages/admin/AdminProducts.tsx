import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { inr } from '../../lib/qty';

const BLANK = { name: '', sku: '', description: '', category_id: '', price: '', moq: '1', order_multiple: '1', stock: '0', gst_rate: '0', active: true, is_new: false, featured: false, images: [] as string[] };
const NUM: [string, string, string][] = [['price', 'Wholesale price (₹)', '0.01'], ['moq', 'MOQ', '1'], ['order_multiple', 'Order multiple', '1'], ['stock', 'Stock', '1'], ['gst_rate', 'GST rate (%)', '0.01']];
const FLAGS: [string, string][] = [['active', 'Active'], ['is_new', 'New arrival'], ['featured', 'Featured']];

export default function AdminProducts() {
  const [ok, setOk] = useState<boolean | null>(null), [list, setList] = useState<any[]>([]), [cats, setCats] = useState<any[]>([]);
  const [f, setF] = useState<any>(BLANK), [id, setId] = useState<string | null>(null), [msg, setMsg] = useState('');

  const load = async () => {
    const [p, c] = await Promise.all([supabase.from('products').select('*').order('created_at', { ascending: false }), supabase.from('categories').select('*').order('sort')]);
    setList(p.data ?? []); setCats(c.data ?? []);
  };
  useEffect(() => { supabase.rpc('is_admin').then(({ data }) => { setOk(!!data); if (data) load(); }); }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = { name: f.name.trim(), sku: f.sku.trim(), description: f.description || null, category_id: f.category_id || null,
      price: +f.price, moq: +f.moq, order_multiple: +f.order_multiple, stock: +f.stock, gst_rate: +f.gst_rate,
      active: f.active, is_new: f.is_new, featured: f.featured, images: f.images };
    const { error } = id ? await supabase.from('products').update(row).eq('id', id) : await supabase.from('products').insert(row);
    if (error) return setMsg(error.code === '23505' ? 'That SKU already exists.' : error.message);
    setMsg('Saved.'); setF(BLANK); setId(null); load();
  };

  const upload = async (files: FileList | null) => {
    const urls: string[] = [];
    for (const file of Array.from(files ?? [])) {
      if (!file.type.startsWith('image/') || file.size > 5e6) { setMsg(`${file.name}: use an image under 5 MB`); continue; }
      const path = `${crypto.randomUUID()}.${file.name.split('.').pop()}`;
      const { error } = await supabase.storage.from('product-images').upload(path, file, { contentType: file.type });
      if (error) { setMsg(error.message); continue; }
      urls.push(supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl);
    }
    setF((x: any) => ({ ...x, images: [...x.images, ...urls] }));
  };

  const del = async (p: any) => {
    if (!confirm(`Delete ${p.name}?`)) return;
    const { error } = await supabase.from('products').delete().eq('id', p.id);
    setMsg(error ? (error.code === '23503' ? 'This product is in past orders. Mark it inactive instead.' : error.message) : 'Deleted.'); load();
  };

  if (ok === null) return <p className="p-6">Checking access…</p>;
  if (!ok) return <p className="p-6">You are not authorised to view this page.</p>;
  const box = 'mt-1 w-full rounded border border-[#D8C7A3] bg-white p-2';
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-4 text-[#3B2A20]">
      <h1 className="font-serif text-3xl">Products</h1>
      <form onSubmit={save} className="grid gap-3 rounded-lg border border-[#D8C7A3] bg-[#FBF8F1] p-4 sm:grid-cols-2">
        <label>Name<input required className={box} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
        <label>SKU / product code<input required className={box} value={f.sku} onChange={e => setF({ ...f, sku: e.target.value })} /></label>
        <label>Category<select className={box} value={f.category_id} onChange={e => setF({ ...f, category_id: e.target.value })}>
          <option value="">None</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        {NUM.map(([k, label, st]) => <label key={k}>{label}<input required type="number" min={k === 'moq' || k === 'order_multiple' ? 1 : 0} step={st} className={box} value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></label>)}
        <label className="sm:col-span-2">Description<textarea rows={3} className={box} value={f.description ?? ''} onChange={e => setF({ ...f, description: e.target.value })} /></label>
        <div className="flex gap-4 sm:col-span-2">{FLAGS.map(([k, label]) => <label key={k}><input type="checkbox" checked={f[k]} onChange={e => setF({ ...f, [k]: e.target.checked })} /> {label}</label>)}</div>
        <div className="sm:col-span-2">
          <input type="file" accept="image/*" multiple onChange={e => upload(e.target.files)} />
          <div className="mt-2 flex flex-wrap gap-3">{f.images.map((u: string, i: number) => (
            <figure key={u} className="w-24 text-xs"><img src={u} alt="" className="h-24 w-24 rounded object-cover" />
              {i === 0 ? <b>Main image</b> : <button type="button" className="underline" onClick={() => setF({ ...f, images: [u, ...f.images.filter((x: string) => x !== u)] })}>Make main</button>}
              <button type="button" className="ml-2 text-red-700 underline" onClick={() => setF({ ...f, images: f.images.filter((x: string) => x !== u) })}>Remove</button></figure>))}</div>
        </div>
        {msg && <p role="status" className="sm:col-span-2">{msg}</p>}
        <div className="flex gap-2 sm:col-span-2">
          <button className="rounded bg-[#C9A96E] px-5 py-2 font-semibold text-[#1a1208]">{id ? 'Save changes' : 'Add product'}</button>
          {id && <button type="button" className="rounded border px-4" onClick={() => { setId(null); setF(BLANK); }}>Cancel</button>}
        </div>
      </form>
      <ul className="space-y-2">{list.map(p => (
        <li key={p.id} className="flex flex-wrap items-center gap-3 rounded border border-[#D8C7A3] p-2 text-sm">
          {p.images?.[0] && <img src={p.images[0]} alt="" className="h-12 w-12 rounded object-cover" />}
          <span className="min-w-40 flex-1"><b>{p.name}</b> · {p.sku}<br />{inr(p.price)} · MOQ {p.moq} × {p.order_multiple} · stock {p.stock} · {p.active ? 'Active' : 'Inactive'}</span>
          <button className="underline" onClick={() => { setId(p.id); setF({ ...BLANK, ...p, category_id: p.category_id ?? '', price: String(p.price), moq: String(p.moq), order_multiple: String(p.order_multiple), stock: String(p.stock), gst_rate: String(p.gst_rate) }); window.scrollTo(0, 0); }}>Edit</button>
          <button className="text-red-700 underline" onClick={() => del(p)}>Delete</button>
        </li>))}</ul>
    </main>);
}
