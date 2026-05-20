import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdmin } from '../../context/AdminContext';

export default function AdminLoginPage() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const { isAdmin, adminLoading } = useAdmin();
  const navigate = useNavigate();

  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  // If already admin, go straight to dashboard
  useEffect(() => {
    if (!authLoading && !adminLoading && isAuthenticated && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, isAdmin, authLoading, adminLoading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    const { error: loginErr } = await login({ email: email.trim(), password });
    setLoading(false);
    if (loginErr) {
      setError(loginErr.message || 'Invalid credentials. Please try again.');
      return;
    }
    // AuthContext will update; AdminContext will re-evaluate;
    // the useEffect above will redirect to /admin once isAdmin is true
  };

  const fillDemo = () => {
    setEmail('admin@vibhintafinery.com');
    setPassword('VibhintaAdmin@2026!');
    setError('');
  };

  const inputBase = {
    width: '100%', padding: '0.85rem 0.85rem 0.85rem 1rem',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', color: '#fff',
    fontSize: '0.9rem', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.25s, box-shadow 0.25s',
    fontFamily: 'inherit',
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0c14',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1.5rem', fontFamily: "'Inter', -apple-system, sans-serif",
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Ambient glow */}
      <div style={{
        position: 'absolute', top: '-200px', left: '50%', transform: 'translateX(-50%)',
        width: '600px', height: '400px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(201,79,107,0.15) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-200px', right: '-100px',
        width: '500px', height: '400px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(91,154,213,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1,
      }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '16px',
            background: 'linear-gradient(135deg, #C94F6B, #7a2040)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
            boxShadow: '0 8px 32px rgba(201,79,107,0.4)',
          }}>
            <ShieldCheck size={28} color="#fff" />
          </div>
          <h1 style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            Admin Portal
          </h1>
          <p style={{ color: '#9aa3b2', fontSize: '0.85rem' }}>
            Vibhinta Finery — Secure Access
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '18px',
          padding: '2rem',
          backdropFilter: 'blur(12px)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
        }}>
          {/* Error */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '0.6rem',
              background: 'rgba(252,129,129,0.1)', border: '1px solid rgba(252,129,129,0.3)',
              borderRadius: '10px', padding: '0.75rem 1rem',
              color: '#fc8181', fontSize: '0.82rem', marginBottom: '1.25rem',
            }}>
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', color: '#9aa3b2', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
                Admin Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@vibhintafinery.com"
                style={inputBase}
                onFocus={e => { e.target.style.borderColor = 'rgba(201,79,107,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(201,79,107,0.12)'; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                autoComplete="username"
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', color: '#9aa3b2', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  style={{ ...inputBase, paddingRight: '3rem' }}
                  onFocus={e => { e.target.style.borderColor = 'rgba(201,79,107,0.6)'; e.target.style.boxShadow = '0 0 0 3px rgba(201,79,107,0.12)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(s => !s)}
                  style={{
                    position: 'absolute', right: '0.75rem', top: '50%',
                    transform: 'translateY(-50%)', background: 'none', border: 'none',
                    color: '#555', cursor: 'pointer', display: 'flex', padding: '0.2rem',
                  }}
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || authLoading}
              style={{
                width: '100%', padding: '0.9rem',
                background: loading ? '#555' : 'linear-gradient(135deg, #C94F6B, #a03255)',
                border: 'none', borderRadius: '10px',
                color: '#fff', fontSize: '0.9rem', fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem',
                letterSpacing: '0.04em',
                boxShadow: loading ? 'none' : '0 8px 24px rgba(201,79,107,0.35)',
                transition: 'all 0.25s',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; }}
            >
              {loading
                ? <><Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> Signing in…</>
                : <><ShieldCheck size={18} /> Sign In to Admin</>
              }
            </button>
          </form>

          {/* Quick fill hint */}
          <div style={{ textAlign: 'center', marginTop: '1.25rem', padding: '0.85rem', background: 'rgba(201,79,107,0.06)', border: '1px solid rgba(201,79,107,0.15)', borderRadius: '10px' }}>
            <p style={{ color: '#9aa3b2', fontSize: '0.72rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              Admin Credentials
            </p>
            <p style={{ color: '#c9ccd4', fontSize: '0.8rem', fontFamily: 'monospace', lineHeight: 1.8 }}>
              admin@vibhintafinery.com<br />
              VibhintaAdmin@2026!
            </p>
            <button
              onClick={fillDemo}
              style={{
                marginTop: '0.6rem', padding: '0.4rem 1rem',
                background: 'rgba(201,79,107,0.2)', border: '1px solid rgba(201,79,107,0.4)',
                borderRadius: '6px', color: '#C94F6B', fontSize: '0.75rem',
                cursor: 'pointer', fontWeight: 600,
                transition: 'background 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,79,107,0.3)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(201,79,107,0.2)'}
            >
              Auto-fill credentials
            </button>
          </div>
        </div>

        {/* Footer */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <a href="/" style={{ color: '#555', fontSize: '0.78rem', textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#9aa3b2'}
            onMouseLeave={e => e.currentTarget.style.color = '#555'}
          >
            ← Back to Vibhinta Finery Store
          </a>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
