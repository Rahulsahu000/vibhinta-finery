import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, Heart, Menu, X, ChevronDown, User, LogOut, Package, Settings, LayoutDashboard } from 'lucide-react';
import { useCart }     from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth }     from '../../context/AuthContext';
import { useAdmin }    from '../../context/AdminContext';
import CartDrawer      from './CartDrawer';
import SearchOverlay   from './SearchOverlay';
import VibhintaLogo    from '../shared/VibhintaLogo';

const NAV_LINKS = [
  { label: 'Shop All',     href: '/shop', dropdown: null },
  { label: 'Kurtis',      href: '/shop?category=kurti',
    dropdown: [
      { label: 'All Kurtis',     href: '/shop?category=kurti' },
      { label: 'Under ₹400',    href: '/shop?category=kurti&max=400' },
      { label: 'Floral Prints',  href: '/shop?category=kurti' },
      { label: 'Cotton Kurtis',  href: '/shop?category=kurti' },
    ],
  },
  { label: 'Co-ords',     href: '/shop?category=coord',
    dropdown: [
      { label: 'All Co-ords',    href: '/shop?category=coord' },
      { label: 'Mul Cotton Sets',href: '/shop?category=coord' },
      { label: 'Printed Sets',   href: '/shop?category=coord' },
      { label: 'Plus Size (3XL)',href: '/shop?category=coord' },
    ],
  },
  { label: 'Dresses & Tops', href: '/shop?category=dress',
    dropdown: [
      { label: 'All Dresses',    href: '/shop?category=dress' },
      { label: 'Midi Dresses',   href: '/shop?category=dress' },
      { label: 'Tops Under ₹500',href: '/shop?category=dress' },
    ],
  },
  { label: 'Activewear',  href: '/shop?category=activewear', dropdown: null },
  { label: 'Fusion Desi', href: '/shop?category=fusion',
    dropdown: [
      { label: 'Ready-to-Wear Sarees', href: '/shop?category=fusion' },
      { label: 'Mirror-Work Blouses',  href: '/shop?category=fusion' },
    ],
  },
  { label: 'About',       href: '/about', dropdown: null },
];

const Navbar = () => {
  const { count }            = useCart();
  const { count: wishCount } = useWishlist();
  const { isAuthenticated, displayName, avatarUrl, logout } = useAuth();
  const { isAdmin } = useAdmin();
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled]             = useState(false);
  const [mobileOpen, setMobileOpen]         = useState(false);
  const [searchOpen, setSearchOpen]         = useState(false);
  const [cartOpen, setCartOpen]             = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [userMenuOpen, setUserMenuOpen]     = useState(false);
  const dropdownTimer = useRef(null);
  const userMenuRef   = useRef(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); setActiveDropdown(null); setUserMenuOpen(false); }, [location.pathname]);

  // Close user menu on outside click
  useEffect(() => {
    const handler = (e) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const isHome = location.pathname === '/';
  const transparent = isHome && !scrolled;

  const iconColor = transparent ? 'white' : 'var(--charcoal)';

  const handleDropdownEnter = (label) => { clearTimeout(dropdownTimer.current); setActiveDropdown(label); };
  const handleDropdownLeave = () => { dropdownTimer.current = setTimeout(() => setActiveDropdown(null), 120); };

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setUserMenuOpen(false);
  };

  return (
    <>
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
      <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Announcement Bar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1100,
        fontSize: '0.6rem', background: 'var(--brand)', color: 'rgba(255,255,255,0.92)',
        padding: '0.45rem', textAlign: 'center',
        fontFamily: 'var(--font-caps)', letterSpacing: '0.2em',
      }}>
        🚚 FREE SHIPPING ABOVE ₹799 &nbsp;·&nbsp; 🎉 CODE VF10 FOR 10% OFF &nbsp;·&nbsp; ALL-INDIA DELIVERY
      </div>

      {/* Main Navbar */}
      <header style={{
        position: 'fixed', top: '28px', left: 0, right: 0, zIndex: 1000,
        background: transparent ? 'transparent' : 'rgba(253,250,247,0.97)',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
        transition: 'all 0.4s var(--ease-luxury)',
        boxShadow: scrolled ? '0 2px 20px rgba(28,24,20,0.08)' : 'none',
      }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', height: '68px' }}>

            {/* Left: Hamburger */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <button onClick={() => setMobileOpen(true)} className="mobile-menu-btn"
                style={{ display: 'none', color: iconColor, padding: '0.25rem' }} aria-label="Open menu">
                <Menu size={22} />
              </button>
            </div>

            {/* Center: Logo */}
            <Link to="/" style={{ display: 'flex', alignItems: 'center' }}>
              <VibhintaLogo variant={transparent ? 'light' : 'dark'} width={190} />
            </Link>

            {/* Right: Icons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.1rem', justifyContent: 'flex-end' }}>

              {/* Search */}
              <NavIconBtn onClick={() => setSearchOpen(true)} title="Search" color={iconColor}>
                <Search size={18} strokeWidth={1.8} />
              </NavIconBtn>

              {/* Wishlist */}
              <Link to="/wishlist" title="Wishlist" style={{ padding: '0.5rem', position: 'relative', color: iconColor, display: 'flex', transition: 'color 0.3s' }}>
                <Heart size={18} strokeWidth={1.8} />
                {wishCount > 0 && <Badge count={wishCount} />}
              </Link>

              {/* Cart */}
              <NavIconBtn onClick={() => setCartOpen(true)} title="Shopping Bag" color={iconColor} style={{ position: 'relative' }}>
                <ShoppingBag size={18} strokeWidth={1.8} />
                {count > 0 && <Badge count={count} />}
              </NavIconBtn>

              {/* User / Account */}
              <div ref={userMenuRef} style={{ position: 'relative' }}>
                <NavIconBtn onClick={() => isAuthenticated ? setUserMenuOpen(o => !o) : navigate('/auth/login')} title={isAuthenticated ? displayName : 'Sign In'} color={iconColor}>
                  {isAuthenticated && avatarUrl ? (
                    <img src={avatarUrl} alt={displayName} style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--brand)' }} />
                  ) : (
                    <User size={18} strokeWidth={1.8} />
                  )}
                </NavIconBtn>

                {/* User dropdown */}
                {isAuthenticated && userMenuOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    background: 'white', border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-md)', minWidth: '200px', zIndex: 200,
                    animation: 'fadeInUp 0.18s ease',
                  }}>
                    <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border)', background: 'var(--brand-pale)' }}>
                      <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--charcoal)' }}>{displayName}</p>
                      <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {/* email hidden for privacy */}
                      </p>
                    </div>
                    <UserMenuLink to="/account" icon={<User size={14} />} onClick={() => setUserMenuOpen(false)}>My Profile</UserMenuLink>
                    <UserMenuLink to="/account" icon={<Package size={14} />} onClick={() => setUserMenuOpen(false)}>My Orders</UserMenuLink>
                    <UserMenuLink to="/wishlist" icon={<Heart size={14} />} onClick={() => setUserMenuOpen(false)}>Wishlist</UserMenuLink>
                    {isAdmin && (
                      <div style={{ borderTop: '1px solid var(--border)' }}>
                        <Link to="/admin" onClick={() => setUserMenuOpen(false)} style={{
                          display: 'flex', alignItems: 'center', gap: '0.6rem',
                          padding: '0.7rem 1rem', fontSize: '0.8rem',
                          color: '#C94F6B', textDecoration: 'none',
                          background: 'rgba(201,79,107,0.05)', transition: 'background 0.2s',
                          fontWeight: 600,
                        }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,79,107,0.1)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'rgba(201,79,107,0.05)'}
                        >
                          <LayoutDashboard size={14} /> Admin Panel
                        </Link>
                      </div>
                    )}
                    <div style={{ borderTop: '1px solid var(--border)' }}>
                      <button onClick={handleLogout} style={{
                        width: '100%', display: 'flex', alignItems: 'center', gap: '0.6rem',
                        padding: '0.7rem 1rem', background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: '0.8rem', color: '#e53e3e', textAlign: 'left',
                      }}
                        onMouseEnter={e => e.currentTarget.style.background = '#fff5f5'}
                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Category Nav */}
          <nav style={{
            display: 'flex', justifyContent: 'center', gap: 0,
            borderTop: `1px solid ${transparent ? 'rgba(255,255,255,0.12)' : 'var(--border)'}`,
          }} className="desktop-nav">
            {NAV_LINKS.map(link => (
              <div key={link.label} style={{ position: 'relative' }}
                onMouseEnter={() => link.dropdown && handleDropdownEnter(link.label)}
                onMouseLeave={handleDropdownLeave}
              >
                <Link to={link.href} style={{
                  display: 'flex', alignItems: 'center', gap: '0.3rem',
                  padding: '0.6rem 1rem',
                  fontFamily: 'var(--font-caps)', fontSize: '0.52rem',
                  letterSpacing: '0.14em', textTransform: 'uppercase',
                  color: transparent ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)',
                  whiteSpace: 'nowrap',
                  borderBottom: location.pathname === link.href.split('?')[0] ? '2px solid var(--brand)' : '2px solid transparent',
                  transition: 'color 0.3s, border-color 0.3s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.color = 'var(--brand)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = transparent ? 'rgba(255,255,255,0.85)' : 'var(--text-secondary)'; }}
                >
                  {link.label}
                  {link.dropdown && <ChevronDown size={10} />}
                </Link>

                {link.dropdown && activeDropdown === link.label && (
                  <div
                    onMouseEnter={() => handleDropdownEnter(link.label)}
                    onMouseLeave={handleDropdownLeave}
                    style={{
                      position: 'absolute', top: '100%', left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'white', border: '1px solid var(--border)',
                      boxShadow: 'var(--shadow-md)', minWidth: '180px', zIndex: 100,
                      padding: '0.5rem 0', animation: 'fadeInUp 0.18s ease',
                    }}
                  >
                    {link.dropdown.map(sub => (
                      <Link key={sub.label} to={sub.href} style={{
                        display: 'block', padding: '0.6rem 1.25rem',
                        fontSize: '0.78rem', color: 'var(--text-secondary)',
                        transition: 'all 0.2s',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--brand-pale)'; e.currentTarget.style.color = 'var(--brand)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <div onClick={() => setMobileOpen(false)} style={{
        position: 'fixed', inset: 0, background: 'rgba(28,24,20,0.55)', zIndex: 1500,
        opacity: mobileOpen ? 1 : 0, pointerEvents: mobileOpen ? 'all' : 'none',
        transition: 'opacity 0.3s', backdropFilter: mobileOpen ? 'blur(4px)' : 'none',
      }} />

      {/* Mobile Drawer */}
      <div style={{
        position: 'fixed', top: 0, left: 0, bottom: 0, width: '82vw', maxWidth: '340px',
        background: 'white', zIndex: 1600,
        transform: mobileOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.4s var(--ease-luxury)',
        overflowY: 'auto', display: 'flex', flexDirection: 'column',
      }}>
        <div style={{ padding: '1.5rem 1.5rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <VibhintaLogo variant="dark" width={150} />
          <button onClick={() => setMobileOpen(false)}><X size={20} /></button>
        </div>

        {/* Auth state in mobile */}
        {isAuthenticated ? (
          <div style={{ padding: '1rem 1.5rem', background: 'var(--brand-pale)', borderBottom: '1px solid var(--border)' }}>
            <p style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--charcoal)' }}>{displayName}</p>
            <Link to="/account" onClick={() => setMobileOpen(false)} style={{ fontSize: '0.72rem', color: 'var(--brand)', textDecoration: 'none' }}>
              View account →
            </Link>
            {isAdmin && (
              <Link to="/admin" onClick={() => setMobileOpen(false)} style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.72rem', color: '#C94F6B', textDecoration: 'none', fontWeight: 600 }}>
                ⚡ Admin Panel →
              </Link>
            )}
          </div>
        ) : (
          <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', gap: '0.75rem' }}>
            <Link to="/auth/login" onClick={() => setMobileOpen(false)} className="btn btn-brand" style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem' }}>Sign In</Link>
            <Link to="/auth/signup" onClick={() => setMobileOpen(false)} className="btn btn-outline" style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem' }}>Register</Link>
          </div>
        )}

        <ul style={{ display: 'flex', flexDirection: 'column', gap: 0, padding: '0.5rem 0', flex: 1 }}>
          {NAV_LINKS.map(link => (
            <li key={link.label}>
              <Link to={link.href} onClick={() => setMobileOpen(false)} style={{
                display: 'block', padding: '0.9rem 1.5rem',
                borderBottom: '1px solid var(--border)',
                fontFamily: 'var(--font-caps)', fontSize: '0.68rem',
                letterSpacing: '0.15em', color: 'var(--charcoal)',
                transition: 'color 0.2s, background 0.2s',
              }}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        {isAuthenticated && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border)' }}>
            <button onClick={handleLogout} style={{
              width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              padding: '0.7rem', background: 'none', border: '1px solid var(--border)',
              color: '#e53e3e', cursor: 'pointer', fontSize: '0.78rem',
            }}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        )}
      </div>

      {/* Spacer */}
      <div style={{ height: 'calc(28px + 100px)' }} />

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
};

// Helper components
function NavIconBtn({ onClick, title, color, children, style }) {
  return (
    <button onClick={onClick} title={title} style={{
      padding: '0.5rem', color: color, display: 'flex', alignItems: 'center',
      justifyContent: 'center', position: 'relative', background: 'none', border: 'none',
      cursor: 'pointer', transition: 'color 0.3s', ...style,
    }}>
      {children}
    </button>
  );
}

function Badge({ count }) {
  return (
    <span style={{
      position: 'absolute', top: '2px', right: '2px',
      width: '16px', height: '16px', borderRadius: '50%',
      background: 'var(--brand)', color: 'white',
      fontSize: '0.5rem', fontWeight: 700,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      lineHeight: 1,
    }}>
      {count > 9 ? '9+' : count}
    </span>
  );
}

function UserMenuLink({ to, icon, onClick, children }) {
  return (
    <Link to={to} onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.7rem 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', textDecoration: 'none', transition: 'background 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--brand-pale)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {icon} {children}
    </Link>
  );
}

export default Navbar;
