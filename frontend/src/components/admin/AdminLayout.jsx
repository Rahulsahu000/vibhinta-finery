import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Package, Users,
  Tag, Mail, LogOut, Menu, X, ExternalLink,
  Bell, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin',            icon: LayoutDashboard, label: 'Dashboard',   end: true },
  { to: '/admin/orders',     icon: ShoppingBag,     label: 'Orders' },
  { to: '/admin/products',   icon: Package,         label: 'Products' },
  { to: '/admin/customers',  icon: Users,           label: 'Customers' },
  { to: '/admin/promos',     icon: Tag,             label: 'Promo Codes' },
  { to: '/admin/newsletter', icon: Mail,            label: 'Newsletter' },
];

function LiveClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: '#888' }}>
      {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  );
}

export default function AdminLayout() {
  const { logout, displayName, avatarUrl } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0f1117', color: '#e8e8e8' }}>

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            zIndex: 999, display: 'none',
          }}
          className="admin-overlay"
        />
      )}

      {/* ── Sidebar ── */}
      <aside style={{
        width: '240px', flexShrink: 0,
        background: '#13151e',
        borderRight: '1px solid #1e2130',
        display: 'flex', flexDirection: 'column',
        position: 'sticky', top: 0, height: '100vh', overflow: 'auto',
        zIndex: 1000,
      }} className={`admin-sidebar${sidebarOpen ? ' open' : ''}`}>

        {/* Brand */}
        <div style={{ padding: '1.5rem 1.25rem', borderBottom: '1px solid #1e2130' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '8px',
              background: 'linear-gradient(135deg, #C94F6B, #8b2846)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.9rem', fontWeight: 800, color: '#fff', flexShrink: 0,
            }}>V</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff', lineHeight: 1.2 }}>Vibhinta</div>
              <div style={{ fontSize: '0.62rem', color: '#888', letterSpacing: '0.12em', textTransform: 'uppercase' }}>Admin Panel</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.65rem 0.9rem', borderRadius: '8px',
                textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500,
                color: isActive ? '#fff' : '#9aa3b2',
                background: isActive ? 'rgba(201,79,107,0.18)' : 'transparent',
                borderLeft: isActive ? '3px solid #C94F6B' : '3px solid transparent',
                transition: 'all 0.2s',
              })}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div style={{ borderTop: '1px solid #1e2130', padding: '1rem 0.75rem' }}>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.55rem 0.9rem', borderRadius: '6px', color: '#9aa3b2',
              fontSize: '0.8rem', textDecoration: 'none', marginBottom: '4px',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#1e2130'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <ExternalLink size={14} /> View Store
          </a>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%',
              padding: '0.55rem 0.9rem', borderRadius: '6px', color: '#e05c7a',
              fontSize: '0.8rem', background: 'none', border: 'none', cursor: 'pointer',
              transition: 'background 0.15s', textAlign: 'left',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#2a1a20'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Top bar */}
        <header style={{
          height: '56px', background: '#13151e',
          borderBottom: '1px solid #1e2130',
          display: 'flex', alignItems: 'center',
          padding: '0 1.5rem', gap: '1rem',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          {/* Mobile hamburger */}
          <button
            className="admin-hamburger"
            onClick={() => setSidebarOpen(s => !s)}
            style={{ background: 'none', border: 'none', color: '#9aa3b2', cursor: 'pointer', display: 'none' }}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div style={{ flex: 1 }} />
          <LiveClock />

          {/* Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName}
                style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div style={{
                width: '30px', height: '30px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #C94F6B, #8b2846)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 700, color: '#fff',
              }}>
                {displayName?.[0]?.toUpperCase()}
              </div>
            )}
            <span style={{ fontSize: '0.82rem', color: '#c9ccd4', maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {displayName}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '1.75rem', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .admin-sidebar {
            position: fixed !important;
            top: 0; left: 0; bottom: 0;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
          }
          .admin-sidebar.open { transform: translateX(0); }
          .admin-overlay { display: block !important; }
          .admin-hamburger { display: flex !important; }
        }
      `}</style>
    </div>
  );
}
