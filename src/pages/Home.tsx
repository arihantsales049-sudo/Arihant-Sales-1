import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

const WHY = ['Wholesale-Focused Collection', 'Multiple Attractive Designs', 'Competitive Wholesale Pricing', 'Easy Bulk Ordering', 'Convenient Order Enquiry', 'Dedicated Business Support', 'Reliable Customer Service'];
const MAP = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Holi Khunt, Meera Gate, Bundi, Rajasthan 323001');

export default function Home() {
  const [cats, setCats] = useState<any[]>([]);
  useEffect(() => { supabase.from('categories').select('*').order('sort').then(r => setCats(r.data ?? [])); }, []);
  const btn = 'rounded px-5 py-3 text-sm font-semibold uppercase tracking-wider';
  return (
    <main className="text-[#3B2A20]">
      {/* Put your own lifestyle photo at public/hero.jpg */}
      <section className="bg-[#1a1208] bg-cover bg-center px-4 py-24 text-center text-[#FBF8F1]"
        style={{ backgroundImage: 'linear-gradient(rgba(26,18,8,.65),rgba(26,18,8,.65)),url(/hero.jpg)' }}>
        <h1 className="font-serif text-4xl md:text-6xl">Wholesale Payal Collection</h1>
        <p className="mx-auto mt-4 max-w-xl">Discover Premium Designs. Buy in Bulk. Grow Your Business with ARIHANT SALES.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/products" className={`${btn} bg-[#C9A96E] text-[#1a1208]`}>EXPLORE COLLECTION</Link>
          <Link to="/products?stock=1" className={`${btn} border border-[#C9A96E]`}>VIEW WHOLESALE PRODUCTS</Link>
          <a href="#contact" className={`${btn} border border-[#FBF8F1]/50`}>CONTACT US</a>
        </div>
      </section>
      <section className="mx-auto max-w-6xl p-6">
        <h2 className="font-serif text-2xl">Shop by category</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {cats.map(c => <Link key={c.id} to={`/products?category=${c.id}`} className="rounded-lg border border-[#D8C7A3] bg-[#FBF8F1] p-6 text-center hover:border-[#C9A96E]">{c.name}</Link>)}
          <Link to="/products?new=1" className="rounded-lg border border-[#D8C7A3] bg-[#FBF8F1] p-6 text-center hover:border-[#C9A96E]">New Arrivals</Link>
        </div>
      </section>
      <section className="bg-[#F1E8D5] p-6"><div className="mx-auto max-w-6xl">
        <h2 className="font-serif text-2xl">Why choose ARIHANT SALES?</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 md:grid-cols-3">{WHY.map(w => <li key={w} className="rounded border border-[#D8C7A3] bg-[#FBF8F1] p-3">{w}</li>)}</ul>
      </div></section>
      <section id="about" className="mx-auto max-w-3xl space-y-3 p-6">
        <h2 className="font-serif text-2xl">About us</h2>
        <p>ARIHANT SALES is dedicated to providing an attractive collection of wholesale payal designs for jewellery retailers, shopkeepers and resellers.</p>
        <p>Our goal is to make bulk ordering simple, convenient and reliable by offering attractive designs, competitive wholesale pricing and dedicated business support.</p>
        <p>We welcome jewellery retailers, wholesalers and business partners to visit our store and explore our collection.</p>
        <p>Please feel welcome to visit our store.</p>
      </section>
      <section id="contact" className="mx-auto max-w-3xl space-y-1 p-6">
        <h2 className="font-serif text-2xl">Contact us</h2>
        <p><a className="underline" href="mailto:arihantsales049@gmail.com">arihantsales049@gmail.com</a></p>
        <p>WhatsApp: <a className="underline" href="https://wa.me/918824278170">8824278170</a>, <a className="underline" href="https://wa.me/919461120692">9461120692</a></p>
        <p>Holi Khunt, Meera Gate, Bundi, Rajasthan 323001, India · <a className="underline" href={MAP} target="_blank" rel="noreferrer">Open in Google Maps</a></p>
      </section>
    </main>);
}
