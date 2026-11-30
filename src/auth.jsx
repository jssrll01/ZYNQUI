import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setProfile(null); return; }
    supabase.from('profiles').select('username,is_admin').eq('id', session.user.id).maybeSingle().then(({ data }) => setProfile(data));
  }, [session]);
  return <Ctx.Provider value={{ user: session ? session.user : null, profile, loading: session === undefined }}>{children}</Ctx.Provider>;
}
