import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, minQty } from './qty';

type Line = { product: Product; qty: number };
type S = { lines: Line[]; add: (p: Product, q?: number) => void; setQty: (id: string, q: number) => void; remove: (id: string) => void; clear: () => void };

// Persisted in localStorage, so the cart is restored when the customer returns.
export const useCart = create<S>()(persist((set) => ({
  lines: [],
  add: (p, q = minQty(p)) => set(s => ({ lines: s.lines.some(l => l.product.id === p.id)
    ? s.lines.map(l => l.product.id === p.id ? { ...l, qty: l.qty + q } : l)
    : [...s.lines, { product: p, qty: q }] })),
  setQty: (id, qty) => set(s => ({ lines: s.lines.map(l => l.product.id === id ? { ...l, qty } : l) })),
  remove: id => set(s => ({ lines: s.lines.filter(l => l.product.id !== id) })),
  clear: () => set({ lines: [] }),
}), { name: 'arihant-cart' }));
