import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import ProductCard, { CatalogProduct } from '../components/ProductCard';

export default function Catalogue() {
  const [sp, setSp] = useSearchParams();
  const [items, setItems] = useState<CatalogProduct[]>([]), [cats, setCats] = useState<any[]>([]);
  const [quick, setQuick] = useState<CatalogProduct | null>(null), [loading, setLoading] = useState(true);
  const q = sp.get('q') ?? '', cat = sp.get('category') ?? '', isNew = sp.get('new') === '1', inStock = sp.get('stock') === '1';
  const min = sp.get('min') ?? '', max = sp.get('max') ?? '';
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };

  useEffect(() => { supabase.from('categories').select('*').order('sort').then(r => setCats(r.data ?? [])); }, []);
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && setQuick(null); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);
  useEffect(() => {
    setLoading(true);
    let r = supabase.from('products').select('*').eq('active', true).order('created_at', { ascending: false });  // RLS also hides inactive items
    const s = q.replace(/[,()%*]/g, '').trim();
    if (s) r = r.or(`name.ilike.%${s}%,sku.ilike.%${s}%`);
    if (cat) r = r.eq('category_id', cat);
    if (isNew) r = r.eq('is_new', true);
    if (inStock) r = r.gt('stock', 0);
    if (min) r = r.gte('price', +min);
    if (max) r = r.lte('price', +max);
    r.then(({ data }) => { setItems((data ?? []) as CatalogProduct[]); setLoading(false); });
  }, [q, cat, isNew, inStock, min, max]);

  const box = 'rounded border border-[#D8C7A3] bg-white p-2 text-sm';
  return (
    <main className="mx-auto max-w-6xl p-4 text-[#3B2A20]">
      <h1 className="font-serif text-3xl">Wholesale Payal Collection</h1>
      <div className="my-4 flex flex-wrap items-center gap-2">
        <input className={box} placeholder="Name or product code" value={q} onChange={e => set('q', e.target.value)} />
        <select className={box} value={cat} onChange={e => set('category', e.target.value)}>
          <option value="">All categories</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <input className={`${box} w-24`} type="number" min={0} placeholder="Min ₹" value={min} onChange={e => set('min', e.target.value)} />
        <input className={`${box} w-24`} type="number" min={0} placeholder="Max ₹" value={max} onChange={e => set('max', e.target.value)} />
        <label className="text-sm"><input type="checkbox" checked={inStock} onChange={e => set('stock', e.target.checked ? '1' : '')} /> In stock</label>
        <label className="text-sm"><input type="checkbox" checked={isNew} onChange={e => set('new', e.target.checked ? '1' : '')} /> New arrivals</label>
      </div>
      {loading ? <p>Loading…</p> : !items.length ? <p>No products match these filters.</p> :
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map(p => <ProductCard key={p.id} p={p} onQuick={() => setQuick(p)} />)}</div>}
      {quick && (
        <div role="dialog" aria-modal="true" aria-label={quick.name} className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4" onClick={() => setQuick(null)}>
          <div className="max-h-full w-full max-w-lg overflow-auto rounded-lg bg-[#FBF8F1] p-4" onClick={e => e.stopPropagation()}>
            <div className="flex gap-2 overflow-x-auto">{quick.images.map(u => <img key={u} src={u} alt={quick.name} className="h-64 rounded" />)}</div>
            <h2 className="mt-3 font-serif text-2xl">{quick.name}</h2>
            <p className="text-sm">SKU {quick.sku} · MOQ {quick.moq}, multiples of {quick.order_multiple}</p>
            <p className="mt-2 text-sm">{quick.description}</p>
            <button className="mt-3 rounded border border-[#C9A96E] px-4 py-2" onClick={() => setQuick(null)}>Close</button>
          </div>
        </div>)}
    </main>);
}
