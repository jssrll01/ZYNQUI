import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useAuth } from '../auth';
import { useToast, grad } from '../ui';
import { when } from '../lib';
import AvatarEditor from '../AvatarEditor';
import { ChevronRight, LogOut, Star, MessageSquare, Ticket, ShieldCheck, FileText, Info } from 'lucide-react';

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
    if ((reg && !f.username.trim()) || !email || !f.password) return setMsg({ t: 'Fill in all required fields marked with *.' });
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
        {reg && <label>Username <i className="req">*</i><input required value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} autoCapitalize="none" autoComplete="username" /></label>}
        <label>Email <i className="req">*</i><input required type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
        <label>Password <i className="req">*</i><input required type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={reg ? 'new-password' : 'current-password'} /></label>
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
    <div className="zq-account pf">
      <header className="pf-head">
        <AvatarEditor name={name} />
        <div className="pf-id">
          <small className="pf-k">Your profile</small>
          <h1 className="pf-name">@{name}</h1>
          <span className="pf-mail">{user.email}</span>
        </div>
      </header>
      <div className="pf-chips">
        {profile && profile.is_admin && <span className="badge ok">Admin</span>}
        <span className="pf-chip">Member since {when(user.created_at)}</span>
      </div>
      {err && <div className="card acct-err"><span>{err}</span><button className="btn" onClick={() => setTick(tick + 1)}>Retry</button></div>}
      <section className="pf-bento">
        <Link to="/account/reviews" className="pf-tile pf-big"><Star size={18} /><b>{counts ? counts.reviews : '-'}</b><span>Reviews</span></Link>
        <div className="pf-tile"><MessageSquare size={18} /><b>{counts && counts.reviews ? avg.toFixed(1) : '-'}</b><span>Avg rating given</span></div>
        <Link to="/account/tickets" className="pf-tile"><Ticket size={18} /><b>{counts ? counts.tickets : '-'}</b><span>Tickets</span></Link>
      </section>
      <h2 className="pf-h">Activity</h2>
      <div className="pf-list">
        <Link to="/account/reviews" className="pf-row"><i><Star size={18} /></i><span>My reviews</span><ChevronRight size={18} /></Link>
        <Link to="/account/tickets" className="pf-row"><i><Ticket size={18} /></i><span>My tickets</span><ChevronRight size={18} /></Link>
      </div>
      <h2 className="pf-h">About and legal</h2>
      <div className="pf-list">
        <Link to="/about" className="pf-row"><i><Info size={18} /></i><span>About ZYNQUI</span><ChevronRight size={18} /></Link>
        <Link to="/privacy" className="pf-row"><i><ShieldCheck size={18} /></i><span>Privacy Policy</span><ChevronRight size={18} /></Link>
        <Link to="/terms" className="pf-row"><i><FileText size={18} /></i><span>Terms of Use</span><ChevronRight size={18} /></Link>
      </div>
      <button className="pf-out" onClick={async () => { await supabase.auth.signOut(); show('Signed out', 'ok'); }}><LogOut size={17} />Sign out</button>
    </div>
  );
}
