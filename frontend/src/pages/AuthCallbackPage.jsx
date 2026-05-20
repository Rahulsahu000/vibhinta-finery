import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AuthCallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // Listen for the auth state change that fires after the redirect
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        // User clicked a password-reset link → send them to the reset form
        navigate('/auth/reset', { replace: true });
      } else if (session) {
        // Normal OAuth sign-in or magic-link sign-in
        navigate('/account', { replace: true });
      } else {
        navigate('/auth/login', { replace: true });
      }
    });

    // Fallback: if onAuthStateChange fires too late, check session directly
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/account', { replace: true });
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--ivory)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--brand-light)', borderTopColor: 'var(--brand)', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Signing you in…</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
