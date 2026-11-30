import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useAuth } from '../auth';
import { useToast } from '../ui';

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
  return (
    <div className="authbox">
      <h1 className="h1">Account</h1>
      <div className="card form">
        <span className="av big">{(profile && profile.username ? profile.username : '?')[0].toUpperCase()}</span>
        <b>@{profile ? profile.username : '...'}</b><span className="muted">{user.email}</span>
        {profile && profile.is_admin && <span className="badge ok">Admin</span>}
        <button className="btn" onClick={async () => { await supabase.auth.signOut(); show('Signed out', 'ok'); }}>Sign out</button>
      </div>
    </div>
  );
}
