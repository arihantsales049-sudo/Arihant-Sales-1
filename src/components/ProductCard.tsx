import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../lib/cart';
import { Product, qtyError, minQty, step, inr } from '../lib/qty';

export type CatalogProduct = Product & { description: string | null; category_id: string | null; is_new: boolean };

export default function ProductCard({ p, onQuick }: { p: CatalogProduct; onQuick: () => void }) {
  const add = useCart(s => s.add);
  const [qty, setQty] = useState(minQty(p)), [added, setAdded] = useState(false);
  const err = p.stock <= 0 ? 'Out of stock' : qtyError(p, qty);
  const btn = 'h-9 w-9 rounded border border-[#C9A96E]';
  return (
    <article className="flex flex-col rounded-lg border border-[#D8C7A3] bg-[#FBF8F1]">
      <button onClick={onQuick} aria-label={`Quick view ${p.name}`} className="aspect-square overflow-hidden rounded-t-lg bg-[#EFE6D2]">
        {p.images?.[0] && <img src={p.images[0]} alt={p.name} loading="lazy" className="h-full w-full object-cover" />}
      </button>
      <div className="flex flex-1 flex-col gap-1 p-3 text-sm">
        <b>{p.name}</b>
        <span className="text-xs">SKU {p.sku}</span>
        <span className="text-lg font-semibold">{inr(p.price)} <small className="font-normal">per pair</small></span>
        <span>MOQ {p.moq}, multiples of {p.order_multiple}</span>
        <span className={p.stock > 0 ? 'text-green-800' : 'text-red-700'}>{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</span>
        <div className="mt-2 flex items-center gap-1">
          <button type="button" className={btn} aria-label="Decrease quantity" onClick={() => setQty(step(p, qty, -1))}>−</button>
          <input type="number" aria-label="Quantity" value={qty} onChange={e => setQty(Math.max(0, +e.target.value))} className="h-9 w-16 rounded border border-[#D8C7A3] text-center" />
          <button type="button" className={btn} aria-label="Increase quantity" onClick={() => setQty(step(p, qty, 1))}>+</button>
          <b className="ml-auto">{inr(p.price * qty)}</b>
        </div>
        {err && <p className="text-xs text-red-700">{err}</p>}
        <button disabled={!!err} onClick={() => { add(p, qty); setAdded(true); setTimeout(() => setAdded(false), 3000); }}
          className="mt-1 rounded bg-[#C9A96E] py-2 font-semibold text-[#1a1208] disabled:opacity-50">Add to Cart</button>
        {added && <p role="status" className="text-xs">Added {qty} × {p.sku}. <Link className="underline" to="/checkout">View cart</Link></p>}
      </div>
    </article>);
}
