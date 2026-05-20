import React, { useState, useEffect } from 'react';
import { Search, Users, ShoppingBag, IndianRupee, RefreshCw } from 'lucide-react';
import { adminGetCustomers } from '../../lib/supabase';
import { formatPrice } from '../../data/products';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await adminGetCustomers();
    setCustomers(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = customers.filter(c => {
    if (!search) return true;
    return c.name?.toLowerCase().includes(search.toLowerCase());
  });

  const totalRevenue = customers.reduce((s, c) => s + (c.totalSpend || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>Customers</h1>
          <p style={{ color: '#666', fontSize: '0.82rem' }}>{customers.length} registered accounts</p>
        </div>
        <button onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: '#1e2130', border: '1px solid #2d3148', borderRadius: '8px', color: '#9aa3b2', cursor: 'pointer', fontSize: '0.8rem' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { icon: Users,         label: 'Total Customers', value: customers.length, color: '#f0b429' },
          { icon: ShoppingBag,   label: 'With Orders',     value: customers.filter(c => c.orderCount > 0).length, color: '#5b9bd5' },
          { icon: IndianRupee,   label: 'Total Revenue',   value: formatPrice(totalRevenue), color: '#C94F6B' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', padding: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={color} />
              </div>
              <div>
                <p style={{ fontSize: '0.68rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</p>
                <p style={{ fontSize: '1.3rem', fontWeight: 700, color: '#fff', lineHeight: 1 }}>{value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.25rem', maxWidth: '400px' }}>
        <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#555' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name…"
          style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem', background: '#13151e', border: '1px solid #2d3148', borderRadius: '8px', color: '#e8e8e8', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
      </div>

      {/* Table */}
      <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', color: '#C94F6B' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#555' }}>No customers found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead style={{ borderBottom: '1px solid #1e2130' }}>
              <tr>
                {['Customer', 'Phone', 'Joined', 'Orders', 'Total Spend', 'Role'].map(h => (
                  <th key={h} style={{ padding: '0.75rem', textAlign: 'left', color: '#555', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #1a1c25', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#161820'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '0.85rem 0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      {c.avatar_url ? (
                        <img src={c.avatar_url} alt="" style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                      ) : (
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, #C94F6B, #8b2846)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                          {c.name?.[0]?.toUpperCase() || '?'}
                        </div>
                      )}
                      <div>
                        <p style={{ color: '#e8e8e8', fontWeight: 500 }}>{c.name || '—'}</p>
                        <p style={{ color: '#555', fontSize: '0.7rem', fontFamily: 'monospace' }}>{c.id.slice(0, 8)}…</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem', color: '#9aa3b2' }}>{c.phone || '—'}</td>
                  <td style={{ padding: '0.75rem', color: '#666', whiteSpace: 'nowrap' }}>
                    {new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td style={{ padding: '0.75rem', color: '#5b9bd5', fontWeight: 600 }}>{c.orderCount}</td>
                  <td style={{ padding: '0.75rem', color: c.totalSpend > 0 ? '#C94F6B' : '#555', fontWeight: c.totalSpend > 0 ? 600 : 400 }}>
                    {c.totalSpend > 0 ? formatPrice(c.totalSpend) : '—'}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {c.is_admin ? (
                      <span style={{ background: '#C94F6B20', color: '#C94F6B', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>Admin</span>
                    ) : (
                      <span style={{ background: '#1e2130', color: '#666', fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px' }}>Customer</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
