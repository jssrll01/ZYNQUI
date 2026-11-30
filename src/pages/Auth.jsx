import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useAuth } from '../auth';
import { useToast } from '../ui';
import { when } from '../lib';
import { ChevronRight, LogOut, Star, MessageSquare, Ticket } from 'lucide-react';

export function Auth({ mode }) {
  const reg = mode === 'register';
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = useAuth();
  const [f, setF] = useState({ username: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ t: '', ok: false });
  useEffect(() => { if (user) nav((loc.state && loc.state.from) || '/', { replace: true }); }, [user]); // eslint-disable-line
  const submit = async (e) => {
    e.preventDefault(); setMsg({ t: '', ok: false });
    const email = f.email.trim();
    if (reg && !/^[A-Za-z0-9_]{3,24}$/.test(f.username)) return setMsg({ t: 'Username: 3 to 24 letters, numbers or underscores.' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return setMsg({ t: 'Enter a valid email.' });
    if (f.password.length < 8) return setMsg({ t: 'Password must be at least 8 characters.' });
    setBusy(true);
    const r = reg
      ? await supabase.auth.signUp({ email, password: f.password, options: { data: { username: f.username } } })
      : await supabase.auth.signInWithPassword({ email, password: f.password });
    setBusy(false);
    if (r.error) return setMsg({ t: r.error.message });
    if (reg && !r.data.session) setMsg({ t: 'Check your email to confirm your account, then sign in.', ok: true });
  };
  return (
    <div className="authbox">
      <h1 className="h1">{reg ? 'Create your account' : 'Welcome back'}</h1>
      <form className="card form" onSubmit={submit}>
        {reg && <label>Username<input value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoCapitalize="none" autoComplete="username" /></label>}
        <label>Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
        <label>Password<input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={reg ? 'new-password' : 'current-password'} /></label>
        {msg.t && <div className={'notice ' + (msg.ok ? 'ok' : 'bad')}>{msg.t}</div>}
        <button className="btn primary" disabled={busy}>{busy ? 'Please wait...' : reg ? 'Create account' : 'Sign in'}</button>
        <p className="muted center">{reg ? <>Already registered? <Link to="/login" state={loc.state}>Sign in</Link></> : <>New here? <Link to="/register" state={loc.state}>Create an account</Link></>}</p>
      </form>
    </div>
  );
}
export function Account() {
  const { user, profile } = useAuth();
  const show = useToast();
  const [counts, setCounts] = useState(null);
  const [avg, setAvg] = useState(0);
  const [err, setErr] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setErr('');
    Promise.all([
      supabase.from('reviews').select('rating').eq('user_id', user.id).limit(1000),
      supabase.from('tickets').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
    ]).then(([r, t]) => {
      if (!alive) return;
      const e = r.error || t.error;
      if (e) { setErr(e.message); return; }
      const rows = r.data || [];
      setAvg(rows.length ? rows.reduce((s, x) => s + x.rating, 0) / rows.length : 0);
      setCounts({ reviews: rows.length, tickets: t.count || 0 });
    });
    return () => { alive = false; };
  }, [user.id, tick]);
  const name = profile && profile.username ? profile.username : String(user.email || '').split('@')[0];
  return (
    <div className="zq-account">
      <section className="acct-hero">
        <span className="av big">{(name || '?')[0].toUpperCase()}</span>
        <b className="acct-name">@{name}</b>
        <span className="acct-mail">{user.email}</span>
        <div className="acct-tags">
          {profile && profile.is_admin && <span className="badge ok">Admin</span>}
          <span className="acct-tag">Member since {when(user.created_at)}</span>
        </div>
      </section>
      {err && <div className="card acct-err"><span>{err}</span><button className="btn" onClick={() => setTick(tick + 1)}>Retry</button></div>}
      <div className="acct-stats">
        <div className="card"><Star size={18} /><b>{counts ? counts.reviews : '-'}</b><small>Reviews</small></div>
        <div className="card"><MessageSquare size={18} /><b>{counts && counts.reviews ? avg.toFixed(1) : '-'}</b><small>Avg rating given</small></div>
        <div className="card"><Ticket size={18} /><b>{counts ? counts.tickets : '-'}</b><small>Tickets</small></div>
      </div>
      <div className="stack acct-btns">
        <Link to="/account/reviews" className="card acct-btn"><Star size={20} /><span>My reviews</span><ChevronRight size={18} /></Link>
        <Link to="/account/tickets" className="card acct-btn"><Ticket size={20} /><span>My tickets</span><ChevronRight size={18} /></Link>
      </div>
      <button className="btn acct-out" onClick={async () => { await supabase.auth.signOut(); show('Signed out', 'ok'); }}><LogOut size={17} />Sign out</button>
    </div>
  );
}
