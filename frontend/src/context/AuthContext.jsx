/**
 * AuthContext — Vibhinta Finery
 * Wraps the entire app and provides auth state to all components.
 * Does NOT import CartContext to avoid circular deps.
 */
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, getProfile, signIn, signUp, signOut, signInWithGoogle, resetPassword, updatePassword, updateProfile } from '../lib/supabase';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (uid) => {
    if (!uid) { setProfile(null); return; }
    const { data } = await getProfile(uid);
    setProfile(data ?? null);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      loadProfile(s?.user?.id ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, s) => {
        setSession(s);
        setUser(s?.user ?? null);
        await loadProfile(s?.user?.id ?? null);
        setLoading(false);
      }
    );
    return () => subscription.unsubscribe();
  }, [loadProfile]);

  // ── Auth actions ──────────────────────────────────────────

  const login = useCallback(async ({ email, password }) => {
    return signIn({ email, password });
  }, []);

  const register = useCallback(async ({ email, password, name }) => {
    return signUp({ email, password, name });
  }, []);

  const logout = useCallback(async () => {
    await signOut();
    setUser(null); setProfile(null); setSession(null);
  }, []);

  const loginWithGoogle = useCallback(() => signInWithGoogle(), []);
  const sendPasswordReset = useCallback((email) => resetPassword(email), []);
  const changePassword = useCallback((pwd) => updatePassword(pwd), []);

  const saveProfile = useCallback(async (updates) => {
    if (!user) return { error: new Error('Not logged in') };
    const { data, error } = await updateProfile(user.id, updates);
    if (!error) setProfile(data);
    return { data, error };
  }, [user]);

  // ── Computed ──────────────────────────────────────────────

  const isAuthenticated = !!user;
  const displayName = profile?.name
    || user?.user_metadata?.full_name
    || user?.user_metadata?.name
    || user?.email?.split('@')[0]
    || 'Guest';
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || null;

  return (
    <AuthContext.Provider value={{
      user, profile, session, loading,
      isAuthenticated, displayName, avatarUrl,
      login, register, logout, loginWithGoogle,
      sendPasswordReset, changePassword, saveProfile,
      refreshProfile: () => loadProfile(user?.id),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
