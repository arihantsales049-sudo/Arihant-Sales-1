import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Catalogue from './pages/Catalogue';
import Login from './pages/Login';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';

// Keeps account, checkout and admin pages out of search results.
function NoIndex() {
  const { pathname } = useLocation();
  useEffect(() => {
    let m = document.querySelector('meta[name=robots]') as HTMLMetaElement | null;
    if (!m) { m = document.createElement('meta'); m.name = 'robots'; document.head.appendChild(m); }
    m.content = /^\/(admin|orders|checkout|login)/.test(pathname) ? 'noindex,nofollow' : 'index,follow';
  }, [pathname]);
  return null;
}

function Install() {
  const [ev, setEv] = useState<any>(null);
  useEffect(() => {
    const h = (e: any) => { e.preventDefault(); setEv(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  return ev ? <button className="fixed bottom-4 right-4 z-30 rounded bg-[#C9A96E] px-4 py-2 font-semibold text-[#1a1208]"
    onClick={async () => { ev.prompt(); await ev.userChoice; setEv(null); }}>Install app</button> : null;
}

const Footer = () => (
  <footer className="mt-12 bg-[#1a1208] p-6 text-sm text-[#FBF8F1]">
    <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-3">
      <div><b className="font-serif text-xl tracking-widest text-[#C9A96E]">ARIHANT SALES</b>
        <p className="mt-2">Your Trusted Partner in Wholesale Payal Collection</p></div>
      <div className="space-y-1"><Link to="/products" className="block">All Products</Link><Link to="/products?new=1" className="block">New Arrivals</Link><Link to="/orders" className="block">My Account</Link></div>
      <div className="space-y-1"><a href="mailto:arihantsales049@gmail.com" className="block">arihantsales049@gmail.com</a>
        <a href="https://wa.me/918824278170" className="block">WhatsApp 8824278170</a><a href="https://wa.me/919461120692" className="block">WhatsApp 9461120692</a>
        <p>Holi Khunt, Meera Gate, Bundi, Rajasthan 323001</p></div>
    </div>
  </footer>);

export default function App() {
  return (
    <BrowserRouter>
      <NoIndex /><Header />
      <Routes>
        <Route path="/" element={<Home />} /><Route path="/products" element={<Catalogue />} />
        <Route path="/login" element={<Login />} /><Route path="/checkout" element={<Checkout />} /><Route path="/orders" element={<Orders />} />
        <Route path="/admin/orders" element={<AdminOrders />} /><Route path="/admin/products" element={<AdminProducts />} />
      </Routes>
      <Footer /><Install />
    </BrowserRouter>);
}
