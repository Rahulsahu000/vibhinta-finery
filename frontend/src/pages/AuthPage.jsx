import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import VibhintaLogo from '../components/shared/VibhintaLogo';
import { useToast } from '../context/ToastContext';

// Google SVG icon
const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
  </svg>
);

const MODES = { login: 'login', signup: 'signup', forgot: 'forgot', reset: 'reset' };

export default function AuthPage() {
  const { mode = 'login' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login, register, loginWithGoogle, sendPasswordReset, changePassword, isAuthenticated, loading: authLoading } = useAuth();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [done, setDone] = useState(false); // success state for forgot

  const from = location.state?.from?.pathname || '/account';

  // Redirect if already logged in
  useEffect(() => {
    if (!authLoading && isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, authLoading, navigate, from]);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (mode === MODES.signup && !form.name.trim())
      errs.name = 'Name is required';
    if (!form.email.match(/^[^@]+@[^@]+\.[^@]+$/))
      errs.email = 'Enter a valid email';
    if (mode !== MODES.forgot) {
      if (form.password.length < 6)
        errs.password = 'Password must be at least 6 characters';
      if (mode === MODES.signup && form.password !== form.confirm)
        errs.confirm = 'Passwords do not match';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (mode === MODES.login) {
        const { error } = await login({ email: form.email, password: form.password });
        if (error) { toast.error(error.message); setErrors({ email: ' ' }); }
        else { toast.success('Welcome back! 🌸'); navigate(from, { replace: true }); }

      } else if (mode === MODES.signup) {
        const { error } = await register({ email: form.email, password: form.password, name: form.name });
        if (error) toast.error(error.message);
        else {
          toast.success('Account created! Check your email to verify. 🎉');
          navigate('/auth/login');
        }

      } else if (mode === MODES.forgot) {
        const { error } = await sendPasswordReset(form.email);
        if (error) toast.error(error.message);
        else setDone(true);

      } else if (mode === MODES.reset) {
        const { error } = await changePassword(form.password);
        if (error) toast.error(error.message);
        else { toast.success('Password updated!'); navigate('/account'); }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    const { error } = await loginWithGoogle();
    if (error) { toast.error(error.message); setLoading(false); }
    // Redirect handled by Supabase OAuth callback
  };

  // ─── Titles ──────────────────────────────────────────────
  const titles = {
    login:  { h: 'Welcome Back', sub: 'Sign in to your Vibhinta Finery account' },
    signup: { h: 'Create Account', sub: 'Join thousands of fashion lovers' },
    forgot: { h: 'Forgot Password?', sub: "We'll send a reset link to your email" },
    reset:  { h: 'Set New Password', sub: 'Choose a strong new password' },
  };
  const t = titles[mode] ?? titles.login;

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--ivory)',
      fontFamily: 'var(--font-sans)',
    }}>
      {/* Left panel — brand image */}
      <div style={{
        flex: 1, display: 'none', position: 'relative', overflow: 'hidden',
      }} className="auth-left-panel">
        <img
          src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1200&q=90"
          alt="Vibhinta Finery fashion"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(28,24,20,0.35) 0%, rgba(201,79,107,0.5) 100%)',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
          padding: '3rem',
        }}>
          <VibhintaLogo variant="light" width={180} />
          <p style={{
            marginTop: '1.5rem', color: 'rgba(255,255,255,0.9)',
            fontFamily: 'var(--font-display)', fontSize: '1.6rem',
            fontStyle: 'italic', lineHeight: 1.4, maxWidth: '340px',
          }}>
            "Fashion is the armor to survive the reality of everyday life."
          </p>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.75rem', marginTop: '0.75rem' }}>
            @vibhinta.finery
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{
        width: '100%', maxWidth: '500px',
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center',
        padding: 'clamp(2rem, 8vw, 5rem) clamp(1.5rem, 6vw, 4rem)',
        margin: '0 auto',
        overflowY: 'auto',
      }}>
        {/* Logo (mobile only) */}
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }} className="auth-logo-mobile">
          <Link to="/"><VibhintaLogo variant="dark" width={160} /></Link>
        </div>

        {/* Heading */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.4rem)',
            color: 'var(--charcoal)', fontWeight: 500, marginBottom: '0.5rem',
          }}>{t.h}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{t.sub}</p>
        </div>

        {/* Success state for forgot password */}
        {done ? (
          <div style={{
            textAlign: 'center', padding: '2.5rem 1.5rem',
            background: 'var(--brand-pale)', border: '1px solid var(--border)',
          }}>
            <CheckCircle size={48} color="var(--brand)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginBottom: '0.5rem', color: 'var(--charcoal)' }}>
              Check Your Email
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.7 }}>
              We sent a password reset link to <strong>{form.email}</strong>
            </p>
            <button onClick={() => navigate('/auth/login')} className="btn btn-brand" style={{ marginTop: '1.5rem', justifyContent: 'center', width: '100%' }}>
              Back to Login
            </button>
          </div>
        ) : (
          <>
            {/* Google OAuth */}
            {(mode === MODES.login || mode === MODES.signup) && (
              <button
                onClick={handleGoogle}
                disabled={loading}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: '0.75rem', padding: '0.85rem',
                  border: '1.5px solid var(--border-dark)', background: 'white',
                  borderRadius: '6px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: 500,
                  color: 'var(--charcoal)', transition: 'all 0.25s',
                  marginBottom: '1.5rem', fontFamily: 'var(--font-sans)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--ivory-warm)'}
                onMouseLeave={e => e.currentTarget.style.background = 'white'}
              >
                <GoogleIcon />
                Continue with Google
              </button>
            )}

            {(mode === MODES.login || mode === MODES.signup) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-dark)' }} />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>OR CONTINUE WITH EMAIL</span>
                <div style={{ flex: 1, height: '1px', background: 'var(--border-dark)' }} />
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate>
              {mode === MODES.signup && (
                <FloatingInput
                  id="auth-name" label="Full Name" type="text"
                  value={form.name} onChange={set('name')}
                  icon={<User size={16} />} error={errors.name}
                  autoComplete="name"
                />
              )}
              {mode !== MODES.reset && (
                <FloatingInput
                  id="auth-email" label="Email Address" type="email"
                  value={form.email} onChange={set('email')}
                  icon={<Mail size={16} />} error={errors.email}
                  autoComplete="email"
                />
              )}
              {mode !== MODES.forgot && (
                <FloatingInput
                  id="auth-password" label={mode === MODES.reset ? 'New Password' : 'Password'}
                  type={showPwd ? 'text' : 'password'}
                  value={form.password} onChange={set('password')}
                  icon={<Lock size={16} />} error={errors.password}
                  autoComplete={mode === MODES.login ? 'current-password' : 'new-password'}
                  suffix={
                    <button type="button" onClick={() => setShowPwd(s => !s)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                      {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  }
                />
              )}
              {(mode === MODES.signup || mode === MODES.reset) && (
                <FloatingInput
                  id="auth-confirm" label="Confirm Password"
                  type={showPwd ? 'text' : 'password'}
                  value={form.confirm} onChange={set('confirm')}
                  icon={<Lock size={16} />} error={errors.confirm}
                  autoComplete="new-password"
                />
              )}

              {mode === MODES.login && (
                <div style={{ textAlign: 'right', marginTop: '-0.5rem', marginBottom: '1.25rem' }}>
                  <Link to="/auth/forgot" style={{ fontSize: '0.78rem', color: 'var(--brand)', textDecoration: 'none' }}>
                    Forgot password?
                  </Link>
                </div>
              )}

              <button
                type="submit" disabled={loading}
                className="btn btn-brand"
                style={{
                  width: '100%', justifyContent: 'center',
                  padding: '0.9rem', fontSize: '0.85rem',
                  letterSpacing: '0.12em', marginTop: '0.5rem',
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> : null}
                {loading ? 'Please wait…' : mode === MODES.login ? 'Sign In' : mode === MODES.signup ? 'Create Account' : mode === MODES.forgot ? 'Send Reset Link' : 'Update Password'}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            {/* Toggle links */}
            <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {mode === MODES.login && (
                <>Don't have an account? <Link to="/auth/signup" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>Sign up free</Link></>
              )}
              {mode === MODES.signup && (
                <>Already have an account? <Link to="/auth/login" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link></>
              )}
              {mode === MODES.forgot && (
                <Link to="/auth/login" style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}>← Back to login</Link>
              )}
            </div>
          </>
        )}

        {/* Back to shop */}
        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <Link to="/" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
            ← Continue shopping without account
          </Link>
        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .auth-left-panel { display: flex !important; }
          .auth-logo-mobile { display: none !important; }
        }
        .auth-input-wrap { position: relative; margin-bottom: 1.1rem; }
        .auth-input-wrap input {
          width: 100%; padding: 0.9rem 0.9rem 0.9rem 2.75rem;
          border: 1.5px solid var(--border-dark);
          background: white; border-radius: 6px;
          font-size: 0.9rem; font-family: var(--font-sans);
          outline: none; transition: border-color 0.2s, box-shadow 0.2s;
          color: var(--charcoal); box-sizing: border-box;
        }
        .auth-input-wrap input:focus { border-color: var(--brand); box-shadow: 0 0 0 3px rgba(201,79,107,0.12); }
        .auth-input-wrap .input-icon { position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }
        .auth-input-wrap .input-suffix { position: absolute; right: 0.75rem; top: 50%; transform: translateY(-50%); }
        .auth-input-wrap label { display: block; font-size: 0.72rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 0.35rem; }
        .auth-input-error { font-size: 0.72rem; color: #e53e3e; margin-top: 0.3rem; }
        .auth-input-wrap.has-error input { border-color: #e53e3e; }
      `}</style>
    </div>
  );
}

// Floating-label style input
function FloatingInput({ id, label, type, value, onChange, icon, error, autoComplete, suffix }) {
  return (
    <div className={`auth-input-wrap${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <div style={{ position: 'relative' }}>
        <span className="input-icon">{icon}</span>
        <input
          id={id} type={type} value={value} onChange={onChange}
          autoComplete={autoComplete} spellCheck={false}
        />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </div>
      {error && error.trim() && <p className="auth-input-error">{error}</p>}
    </div>
  );
}
