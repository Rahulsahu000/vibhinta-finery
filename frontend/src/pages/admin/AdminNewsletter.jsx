import React, { useState, useEffect } from 'react';
import { Search, Download, Mail, RefreshCw } from 'lucide-react';
import { adminGetNewsletterSubscribers } from '../../lib/supabase';

function exportCSV(subs) {
  const rows = [
    ['Email', 'Name', 'Subscribed At'],
    ...subs.map(s => [s.email, s.name || '', new Date(s.subscribed_at).toISOString().slice(0, 10)]),
  ];
  const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a'); a.href = url; a.download = 'newsletter_subscribers.csv'; a.click();
  URL.revokeObjectURL(url);
}

export default function AdminNewsletter() {
  const [subs, setSubs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    const { data } = await adminGetNewsletterSubscribers();
    setSubs(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = subs.filter(s => {
    if (!search) return true;
    return s.email.toLowerCase().includes(search.toLowerCase()) || s.name?.toLowerCase().includes(search.toLowerCase());
  });

  // Subscribers by month (last 6)
  const byMonth = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date(); d.setMonth(d.getMonth() - i);
    const key = d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    byMonth[key] = 0;
  }
  subs.forEach(s => {
    const d = new Date(s.subscribed_at);
    const key = d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    if (key in byMonth) byMonth[key]++;
  });
  const maxM = Math.max(...Object.values(byMonth), 1);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>Newsletter</h1>
          <p style={{ color: '#666', fontSize: '0.82rem' }}>{subs.length} subscribers</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => exportCSV(subs)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: '#1e2130', border: '1px solid #2d3148', borderRadius: '8px', color: '#9aa3b2', cursor: 'pointer', fontSize: '0.8rem' }}>
            <Download size={14} /> Export CSV
          </button>
          <button onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1rem', background: '#1e2130', border: '1px solid #2d3148', borderRadius: '8px', color: '#9aa3b2', cursor: 'pointer', fontSize: '0.8rem' }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Stats + Growth chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.25rem', marginBottom: '1.5rem' }} className="admin-nl-grid">
        <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#a78bfa20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mail size={20} color="#a78bfa" />
            </div>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#666', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Total Subscribers</p>
              <p style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', lineHeight: 1 }}>{subs.length}</p>
            </div>
          </div>
          <div>
            <p style={{ fontSize: '0.7rem', color: '#666', marginBottom: '0.35rem' }}>This month</p>
            <p style={{ fontSize: '1.3rem', fontWeight: 700, color: '#a78bfa' }}>
              +{Object.values(byMonth)[5] || 0}
            </p>
          </div>
        </div>

        <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', padding: '1.5rem' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '1rem' }}>Growth — Last 6 Months</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '80px' }}>
            {Object.entries(byMonth).map(([month, count]) => (
              <div key={month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '100%', height: `${Math.max((count / maxM) * 70, count > 0 ? 4 : 1)}px`, background: 'linear-gradient(to top, #a78bfa, #c4b5fd)', borderRadius: '3px 3px 0 0', transition: 'height 0.4s ease' }} />
                <p style={{ fontSize: '0.6rem', color: '#555', textAlign: 'center', lineHeight: 1.2 }}>{month.split(' ')[0]}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1.25rem', maxWidth: '400px' }}>
        <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#555' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by email or name…"
          style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem', background: '#13151e', border: '1px solid #2d3148', borderRadius: '8px', color: '#e8e8e8', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
      </div>

      {/* Table */}
      <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', color: '#C94F6B' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#555' }}>No subscribers found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead style={{ borderBottom: '1px solid #1e2130' }}>
              <tr>
                {['#', 'Email', 'Name', 'Subscribed'].map(h => (
                  <th key={h} style={{ padding: '0.75rem', textAlign: 'left', color: '#555', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s.id} style={{ borderBottom: '1px solid #1a1c25', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#161820'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '0.75rem', color: '#555', width: '40px' }}>{i + 1}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#a78bfa20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Mail size={12} color="#a78bfa" />
                      </div>
                      <span style={{ color: '#e8e8e8' }}>{s.email}</span>
                    </div>
                  </td>
                  <td style={{ padding: '0.75rem', color: '#9aa3b2' }}>{s.name || '—'}</td>
                  <td style={{ padding: '0.75rem', color: '#666', whiteSpace: 'nowrap' }}>
                    {new Date(s.subscribed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 700px) { .admin-nl-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
