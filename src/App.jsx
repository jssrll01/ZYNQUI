import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink, Link, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { LayoutGrid, Megaphone, Star, LifeBuoy, User, Search, Download, ShoppingBag } from 'lucide-react';
import { AuthProvider, useAuth } from './auth';
import { ToastProvider, Empty } from './ui';
import { configured } from './supabase';
import Store, { SearchPage } from './pages/Store';
import AppPage from './pages/AppPage';
import Announcements from './pages/Announcements';
import Reviews from './pages/Reviews';
import Support from './pages/Support';
import { Auth, Account } from './pages/Auth';
import { About, Privacy, Terms } from './pages/Info';

function Shell() {
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [inst, setInst] = useState(null);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => {
    const h = (e) => { e.preventDefault(); setInst(e); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  const install = async () => { inst.prompt(); await inst.userChoice; setInst(null); };
  const go = (e) => { e.preventDefault(); if (q.trim()) nav('/search?q=' + encodeURIComponent(q.trim())); };
  const items = [['/', 'Apps', LayoutGrid], ['/announcements', 'News', Megaphone], ['/reviews', 'Reviews', Star], ['/support', 'Support', LifeBuoy], user ? ['/account', 'Account', User] : ['/login', 'Sign in', User]];
  return (
    <>
      <header className="top"><div className="wrap">
        <Link to="/" className="logo"><span className="logo-mark"><ShoppingBag size={18} /></span><b>ZYNQUI</b></Link>
        <nav className="dnav">{items.map(([to, l]) => <NavLink key={to} to={to} end={to === '/'}>{l}</NavLink>)}</nav>
        <form className="search" onSubmit={go}><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search apps and news" aria-label="Search" /></form>
        {inst && <button className="btn primary sm" onClick={install}><Download size={16} />Install</button>}
      </div></header>
      <main className="wrap page" key={loc.pathname}>
        <Routes>
          <Route path="/" element={<Store />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/app/:slug" element={<AppPage />} />
          <Route path="/announcements" element={<Announcements />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/support" element={<Support />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/register" element={<Auth mode="register" />} />
          <Route path="/account" element={user ? <Account /> : <Navigate to="/login" />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<Empty title="Page not found"><Link className="btn primary" to="/">Back to the store</Link></Empty>} />
        </Routes>
      </main>
      <footer className="foot wrap"><span>© 2026 ZYNQUI</span><Link to="/about">About</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></footer>
      <nav className="tabs">{items.map(([to, l, I]) => <NavLink key={to} to={to} end={to === '/'}><I size={21} /><span>{l}</span></NavLink>)}</nav>
    </>
  );
}
export default function App() {
  if (!configured) return <div className="wrap"><Empty title="Missing configuration" text="Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env or in your host settings." /></div>;
  return <BrowserRouter><ToastProvider><AuthProvider><Shell /></AuthProvider></ToastProvider></BrowserRouter>;
}
