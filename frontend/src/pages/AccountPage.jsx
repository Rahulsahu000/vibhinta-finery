import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User, Package, Heart, LogOut, Edit3, Phone, Mail,
  ChevronRight, ShoppingBag, ArrowRight, Loader2, Check,
  MapPin, Clock, CheckCircle, Truck, Star,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getUserOrders } from '../lib/supabase';

const TAB = { profile: 'profile', orders: 'orders', wishlist: 'wishlist' };

const STATUS_CONFIG = {
  pending:   { label: 'Order Placed',  icon: <ShoppingBag size={14} />, color: '#f59e0b' },
  confirmed: { label: 'Confirmed',     icon: <CheckCircle size={14} />, color: '#10b981' },
  shipped:   { label: 'Shipped',       icon: <Truck size={14} />,       color: '#3b82f6' },
  delivered: { label: 'Delivered',     icon: <Check size={14} />,       color: '#22c55e' },
  cancelled: { label: 'Cancelled',     icon: <span>×</span>,            color: '#ef4444' },
};

export default function AccountPage() {
  const { user, profile, displayName, avatarUrl, logout, saveProfile, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [tab, setTab]         = useState(TAB.profile);
  const [orders, setOrders]   = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [expandedOrder, setExpandedOrder] = useState(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) navigate('/auth/login', { replace: true });
  }, [isAuthenticated, authLoading, navigate]);

  // Pre-fill profile form
  useEffect(() => {
    if (profile) setFormData({ name: profile.name || displayName, phone: profile.phone || '' });
  }, [profile, displayName]);

  // Load orders when tab switches
  useEffect(() => {
    if (tab === TAB.orders && user) {
      setOrdersLoading(true);
      getUserOrders(user.id).then(({ data }) => {
        setOrders(data ?? []);
        setOrdersLoading(false);
      });
    }
  }, [tab, user]);

  const handleLogout = async () => {
    await logout();
    toast.info('Signed out successfully.');
    navigate('/');
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    const { error } = await saveProfile(formData);
    setSaving(false);
    if (error) toast.error('Failed to save. Please try again.');
    else { toast.success('Profile updated! ✨'); setEditing(false); }
  };

  if (authLoading) return (
    <div style={{ paddingTop: '140px', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Loader2 size={32} style={{ animation: 'spin 0.8s linear infinite', color: 'var(--brand)' }} />
    </div>
  );

  return (
    <div className="page-enter" style={{ paddingTop: '120px', minHeight: '80vh', background: 'var(--ivory)', paddingBottom: '5rem' }}>
      <div className="container" style={{ maxWidth: '1100px' }}>

        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, var(--charcoal) 0%, var(--charcoal-mid) 100%)',
          padding: '2.5rem 2rem', marginBottom: '2rem',
          display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap',
        }}>
          {/* Avatar */}
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: 'var(--brand)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            overflow: 'hidden', flexShrink: 0,
            border: '3px solid rgba(255,255,255,0.2)',
          }}>
            {avatarUrl
              ? <img src={avatarUrl} alt={displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ color: 'white', fontSize: '1.8rem', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
                  {displayName[0]?.toUpperCase()}
                </span>
            }
          </div>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem', letterSpacing: '0.2em', fontFamily: 'var(--font-caps)', marginBottom: '0.25rem' }}>
              MY ACCOUNT
            </p>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'white', fontWeight: 400, marginBottom: '0.25rem', fontStyle: 'italic' }}>
              {displayName}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.8rem' }}>{user?.email}</p>
          </div>
          <button onClick={handleLogout} style={{
            marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.6rem 1.1rem', background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)',
            cursor: 'pointer', fontSize: '0.75rem', letterSpacing: '0.08em',
            transition: 'all 0.25s', borderRadius: '2px',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '1.5rem' }} className="account-grid">
          {/* Sidebar tabs */}
          <div>
            {[
              { key: TAB.profile,  icon: <User size={16} />,    label: 'Profile' },
              { key: TAB.orders,   icon: <Package size={16} />, label: 'My Orders' },
            ].map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.85rem 1rem', textAlign: 'left', cursor: 'pointer',
                background: tab === t.key ? 'var(--brand-pale)' : 'white',
                border: 'none',
                borderLeft: tab === t.key ? '3px solid var(--brand)' : '3px solid transparent',
                color: tab === t.key ? 'var(--brand)' : 'var(--text-secondary)',
                fontSize: '0.82rem', fontWeight: tab === t.key ? 600 : 400,
                marginBottom: '2px', transition: 'all 0.2s',
              }}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div style={{ background: 'white', border: '1px solid var(--border)', padding: '2rem', minHeight: '400px' }}>

            {/* ── Profile ── */}
            {tab === TAB.profile && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontStyle: 'italic', color: 'var(--charcoal)' }}>
                    Profile Information
                  </h2>
                  {!editing && (
                    <button onClick={() => setEditing(true)} style={{
                      display: 'flex', alignItems: 'center', gap: '0.4rem',
                      padding: '0.5rem 1rem', border: '1px solid var(--border-dark)',
                      background: 'white', cursor: 'pointer', fontSize: '0.75rem', color: 'var(--text-secondary)',
                    }}>
                      <Edit3 size={13} /> Edit
                    </button>
                  )}
                </div>

                <div style={{ display: 'grid', gap: '1.25rem', maxWidth: '440px' }}>
                  <ProfileField
                    label="Full Name" icon={<User size={15} />}
                    value={formData.name} editing={editing}
                    onChange={v => setFormData(f => ({ ...f, name: v }))}
                    placeholder="Your name"
                  />
                  <ProfileField
                    label="Email Address" icon={<Mail size={15} />}
                    value={user?.email || ''} editing={false}
                    readonly note="Email cannot be changed"
                  />
                  <ProfileField
                    label="Phone Number" icon={<Phone size={15} />}
                    value={formData.phone} editing={editing}
                    onChange={v => setFormData(f => ({ ...f, phone: v }))}
                    placeholder="+91 98765 43210"
                    type="tel"
                  />
                </div>

                {editing && (
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                    <button onClick={handleSaveProfile} disabled={saving} className="btn btn-brand" style={{ opacity: saving ? 0.7 : 1 }}>
                      {saving ? <Loader2 size={14} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Check size={14} />}
                      {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                    <button onClick={() => setEditing(false)} className="btn btn-outline">Cancel</button>
                  </div>
                )}
              </div>
            )}

            {/* ── Orders ── */}
            {tab === TAB.orders && (
              <div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontStyle: 'italic', color: 'var(--charcoal)', marginBottom: '1.5rem' }}>
                  Order History
                </h2>

                {ordersLoading ? (
                  <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}>
                    <Loader2 size={28} style={{ animation: 'spin 0.8s linear infinite', color: 'var(--brand)' }} />
                  </div>
                ) : orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
                    <ShoppingBag size={48} color="var(--brand-light)" strokeWidth={1} style={{ marginBottom: '1rem' }} />
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>You haven't placed any orders yet.</p>
                    <Link to="/shop" className="btn btn-brand">Browse Collection <ArrowRight size={14} /></Link>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {orders.map(order => {
                      const st = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.pending;
                      const isExpanded = expandedOrder === order.id;
                      return (
                        <div key={order.id} style={{ border: '1px solid var(--border)', overflow: 'hidden' }}>
                          {/* Order header */}
                          <button
                            onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                            style={{
                              width: '100%', display: 'flex', alignItems: 'center', gap: '1rem',
                              padding: '1rem 1.25rem', background: isExpanded ? 'var(--brand-pale)' : 'white',
                              border: 'none', cursor: 'pointer', textAlign: 'left', flexWrap: 'wrap',
                              transition: 'background 0.2s',
                            }}
                          >
                            <div style={{ flex: 1, minWidth: '150px' }}>
                              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.1em', fontFamily: 'var(--font-caps)', marginBottom: '0.2rem' }}>
                                ORDER
                              </p>
                              <p style={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600, color: 'var(--charcoal)' }}>
                                #{order.id.slice(0, 8).toUpperCase()}
                              </p>
                            </div>
                            <div style={{ flex: 1, minWidth: '120px' }}>
                              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Date</p>
                              <p style={{ fontSize: '0.82rem', color: 'var(--charcoal)' }}>
                                {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </p>
                            </div>
                            <div style={{ flex: 1, minWidth: '100px' }}>
                              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>Total</p>
                              <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--brand)' }}>
                                ₹{order.grand_total}
                              </p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.3rem 0.75rem', background: `${st.color}15`, color: st.color, fontSize: '0.72rem', fontWeight: 600, borderRadius: '20px' }}>
                              {st.icon} {st.label}
                            </div>
                            <ChevronRight size={16} color="var(--text-muted)" style={{ transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
                          </button>

                          {/* Order items */}
                          {isExpanded && (
                            <div style={{ borderTop: '1px solid var(--border)', padding: '1.25rem' }}>
                              {(order.order_items ?? []).map(item => (
                                <div key={item.id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.85rem' }}>
                                  {item.image_url && (
                                    <img src={item.image_url} alt="" style={{ width: '50px', height: '62px', objectFit: 'cover', flexShrink: 0 }} />
                                  )}
                                  <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--charcoal)', marginBottom: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                      {item.product_name}
                                    </p>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                      Qty: {item.qty}{item.selected_size ? ` · Size: ${item.selected_size}` : ''}
                                    </p>
                                  </div>
                                  <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--charcoal)', flexShrink: 0 }}>₹{item.line_total}</p>
                                </div>
                              ))}
                              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                  <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: '0.3rem' }} />
                                  {order.delivery_city}, {order.delivery_state}
                                </div>
                                <Link
                                  to={`/order/${order.id}`}
                                  style={{ fontSize: '0.75rem', color: 'var(--brand)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                                >
                                  View Details <ArrowRight size={12} />
                                </Link>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 700px) {
          .account-grid { grid-template-columns: 1fr !important; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function ProfileField({ label, icon, value, editing, onChange, placeholder, type = 'text', readonly = false, note }) {
  return (
    <div>
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
        {icon} {label}
      </label>
      {editing && !readonly ? (
        <input
          type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ width: '100%', padding: '0.7rem 0.9rem', border: '1.5px solid var(--border-dark)', background: 'white', fontSize: '0.88rem', fontFamily: 'var(--font-sans)', outline: 'none', borderRadius: '4px', boxSizing: 'border-box', transition: 'border-color 0.2s' }}
          onFocus={e => e.target.style.borderColor = 'var(--brand)'}
          onBlur={e => e.target.style.borderColor = 'var(--border-dark)'}
        />
      ) : (
        <p style={{ fontSize: '0.9rem', color: value ? 'var(--charcoal)' : 'var(--text-muted)', padding: '0.7rem 0', borderBottom: '1px solid var(--border)', fontStyle: value ? 'normal' : 'italic' }}>
          {value || `No ${label.toLowerCase()} set`}
          {note && <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>({note})</span>}
        </p>
      )}
    </div>
  );
}
