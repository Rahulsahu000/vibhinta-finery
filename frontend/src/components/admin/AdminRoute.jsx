import { Navigate } from 'react-router-dom';
import { Loader2, ShieldX } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';

/**
 * AdminRoute — guards all /admin/* pages (but NOT /admin/login).
 * Redirects to /admin/login if unauthenticated.
 * Shows Access Denied if authenticated but not admin.
 */
export default function AdminRoute({ children }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { isAdmin, adminLoading } = useAdmin();

  if (authLoading || adminLoading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#0a0c14',
      }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={36} style={{ animation: 'spin 0.8s linear infinite', color: '#C94F6B', marginBottom: '1rem' }} />
          <p style={{ color: '#555', fontSize: '0.82rem', fontFamily: 'sans-serif' }}>Loading admin panel…</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: '#0a0c14', color: '#fff',
        textAlign: 'center', padding: '2rem',
        fontFamily: "'Inter', sans-serif",
      }}>
        <ShieldX size={60} style={{ color: '#C94F6B', marginBottom: '1.5rem' }} />
        <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.5rem' }}>Access Denied</h1>
        <p style={{ color: '#666', marginBottom: '2rem', maxWidth: '360px', lineHeight: 1.6 }}>
          Your account does not have admin privileges.<br />
          Please sign in with the admin credentials.
        </p>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <a href="/admin/login" style={{
            padding: '0.75rem 2rem', background: '#C94F6B', color: '#fff',
            borderRadius: '8px', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600,
          }}>
            Try Admin Login
          </a>
          <a href="/" style={{
            padding: '0.75rem 2rem', background: '#1e2130', color: '#9aa3b2',
            borderRadius: '8px', textDecoration: 'none', fontSize: '0.88rem',
          }}>
            ← Back to Store
          </a>
        </div>
      </div>
    );
  }

  return children;
}
