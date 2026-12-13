import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useCart } from '../lib/cart';

export default function Header() {
  const [open, setOpen] = useState(false), [cats, setCats] = useState<any[]>([]), [q, setQ] = useState('');
  const count = useCart(s => s.lines.length), nav = useNavigate();
  useEffect(() => { supabase.from('categories').select('*').order('sort').then(r => setCats(r.data ?? [])); }, []);
  const go = () => setOpen(false);
  const item = 'block px-3 py-2 hover:text-[#C9A96E]';
  return (
    <header className="sticky top-0 z-30 border-b border-[#C9A96E] bg-[#1a1208] text-[#FBF8F1]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 p-3">
        <Link to="/" className="font-serif text-xl tracking-widest text-[#C9A96E]">ARIHANT SALES</Link>
        <form className="order-last w-full md:order-none md:flex-1" onSubmit={e => { e.preventDefault(); nav(`/products?q=${encodeURIComponent(q)}`); }}>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by name or SKU" aria-label="Search products"
            className="w-full rounded bg-[#3B2A20] p-2 text-sm placeholder:text-[#FBF8F1]/60" />
        </form>
        <a href="https://wa.me/918824278170" className="ml-auto text-sm text-[#C9A96E]">WhatsApp</a>
        <Link to="/orders" className="text-sm">My Account</Link>
        <Link to="/checkout" className="rounded bg-[#C9A96E] px-3 py-1 text-sm font-semibold text-[#1a1208]">My Cart ({count})</Link>
        <button className="md:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
      </div>
      <nav className={`${open ? 'block' : 'hidden'} border-t border-[#3B2A20] text-sm md:block`}>
        <div className="mx-auto flex max-w-6xl flex-col md:flex-row md:flex-wrap">
          <Link className={item} to="/" onClick={go}>Home</Link>
          <Link className={item} to="/products" onClick={go}>All Products</Link>
          {cats.map(c => <Link key={c.id} className={item} to={`/products?category=${c.id}`} onClick={go}>{c.name}</Link>)}
          <Link className={item} to="/products?new=1" onClick={go}>New Arrivals</Link>
          <Link className={item} to="/#about" onClick={go}>About Us</Link>
          <Link className={item} to="/#contact" onClick={go}>Contact Us</Link>
        </div>
      </nav>
    </header>);
}
