import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useAuth } from '../auth';
import { useToast, AppIcon, Stars } from '../ui';
import { when } from '../lib';
import { LayoutGrid, Megaphone, LifeBuoy, LogOut, Star, MessageSquare, Ticket } from 'lucide-react';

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
  const [revs, setRevs] = useState(null);
  const [tix, setTix] = useState(null);
  const [apps, setApps] = useState({});
  const [err, setErr] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setErr('');
    Promise.all([
      supabase.from('reviews').select('id,app_id,rating,body').eq('user_id', user.id).limit(100),
      supabase.from('tickets').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50),
      supabase.from('apps_view').select('id,slug,name,logo_url'),
    ]).then(([r, t, ap]) => {
      if (!alive) return;
      const e = r.error || t.error || ap.error;
      if (e) { setErr(e.message); return; }
      const m = {};
      (ap.data || []).forEach((x) => { m[x.id] = x; });
      setApps(m); setRevs(r.data || []); setTix(t.data || []);
    });
    return () => { alive = false; };
  }, [user.id, tick]);
  const name = profile && profile.username ? profile.username : String(user.email || '').split('@')[0];
  const avg = revs && revs.length ? revs.reduce((s, r) => s + r.rating, 0) / revs.length : 0;
  const links = [['/', 'Apps', LayoutGrid], ['/announcements', 'News', Megaphone], ['/support', 'Support', LifeBuoy]];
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
        <div className="card"><Star size={18} /><b>{revs ? revs.length : '-'}</b><small>Reviews</small></div>
        <div className="card"><MessageSquare size={18} /><b>{revs && revs.length ? avg.toFixed(1) : '-'}</b><small>Avg rating given</small></div>
        <div className="card"><Ticket size={18} /><b>{tix ? tix.length : '-'}</b><small>Tickets</small></div>
      </div>
      <h2 className="sec">My reviews</h2>
      {revs === null ? null : revs.length === 0 ? <p className="muted pad">You have not reviewed any app yet.</p> : (
        <div className="stack">{revs.map((r) => { const ap = apps[r.app_id]; return ap ? (
          <Link key={r.id} to={'/app/' + ap.slug} className="card acct-rev"><AppIcon app={ap} size={44} />
            <div><b>{ap.name}</b><Stars value={r.rating} size={13} /><p>{r.body}</p></div></Link>
        ) : null; })}</div>
      )}
      <h2 className="sec">My tickets</h2>
      {tix === null ? null : tix.length === 0 ? <p className="muted pad">No tickets yet.</p> : (
        <div className="stack">{tix.slice(0, 5).map((t) => (
          <Link key={t.id} to="/support" className="card acct-tix"><div><b>{t.subject}</b><small>{when(t.created_at)}</small></div><span className="badge">{t.status}</span></Link>
        ))}</div>
      )}
      <h2 className="sec">Quick links</h2>
      <div className="acct-links">{links.map(([to, l, I]) => <Link key={to} to={to} className="card"><I size={20} /><span>{l}</span></Link>)}</div>
      <button className="btn acct-out" onClick={async () => { await supabase.auth.signOut(); show('Signed out', 'ok'); }}><LogOut size={17} />Sign out</button>
    </div>
  );
}
