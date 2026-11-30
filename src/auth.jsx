import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setProfile(null); return; }
    supabase.from('profiles').select('username,is_admin,avatar_url,avatar_changed_at').eq('id', session.user.id).maybeSingle().then(({ data }) => setProfile(data));
  }, [session, tick]);
  return <Ctx.Provider value={{ user: session ? session.user : null, profile, refresh: () => setTick((n) => n + 1), loading: session === undefined }}>{children}</Ctx.Provider>;
}
