import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp, ShoppingBag, Package, Users, Mail,
  ArrowRight, RefreshCw, AlertCircle, IndianRupee,
} from 'lucide-react';
import { getAdminStats, adminGetOrders, supabase } from '../../lib/supabase';
import { formatPrice } from '../../data/products';

const STATUS_COLOR = {
  pending:   { bg: '#2a2310', text: '#f0b429', dot: '#f0b429' },
  confirmed: { bg: '#102520', text: '#3ecf8e', dot: '#3ecf8e' },
  shipped:   { bg: '#0e1e30', text: '#5b9bd5', dot: '#5b9bd5' },
  delivered: { bg: '#122010', text: '#48bb78', dot: '#48bb78' },
  cancelled: { bg: '#2a1010', text: '#fc8181', dot: '#fc8181' },
};

function StatusBadge({ status }) {
  const c = STATUS_COLOR[status] ?? STATUS_COLOR.pending;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      padding: '3px 10px', borderRadius: '20px',
      background: c.bg, color: c.text,
      fontSize: '0.7rem', fontWeight: 600, textTransform: 'capitalize',
    }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: c.dot }} />
      {status}
    </span>
  );
}

function KpiCard({ icon: Icon, label, value, sub, color = '#C94F6B', link }) {
  const inner = (
    <div style={{
      background: '#13151e', border: '1px solid #1e2130',
      borderRadius: '12px', padding: '1.25rem 1.5rem',
      display: 'flex', gap: '1rem', alignItems: 'flex-start',
      transition: 'border-color 0.2s, transform 0.2s',
      cursor: link ? 'pointer' : 'default',
    }}
    onMouseEnter={e => { if (link) { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}}
    onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e2130'; e.currentTarget.style.transform = 'none'; }}
    >
      <div style={{
        width: '42px', height: '42px', borderRadius: '10px',
        background: `${color}20`, display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon size={20} color={color} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '0.72rem', color: '#666', marginBottom: '0.3rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          {label}
        </p>
        <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', lineHeight: 1 }}>
          {value}
        </p>
        {sub && <p style={{ fontSize: '0.72rem', color: '#666', marginTop: '0.3rem' }}>{sub}</p>}
      </div>
    </div>
  );
  return link ? <Link to={link} style={{ textDecoration: 'none' }}>{inner}</Link> : inner;
}

function RevenueChart({ data }) {
  const entries = Object.entries(data);
  const maxVal  = Math.max(...entries.map(([, v]) => v), 1);
  const chartH  = 120;

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: `${chartH + 24}px`, minWidth: '600px' }}>
        {entries.map(([date, val]) => {
          const barH = Math.max((val / maxVal) * chartH, val > 0 ? 4 : 1);
          const d = new Date(date + 'T00:00:00');
          const label = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
          const isToday = date === new Date().toISOString().slice(0, 10);
          return (
            <div key={date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
              title={`${label}: ${formatPrice(val)}`}>
              <div style={{
                width: '100%', height: `${barH}px`,
                background: isToday
                  ? 'linear-gradient(to top, #C94F6B, #e07090)'
                  : val > 0 ? 'linear-gradient(to top, #3b4a6b, #5b7abf)' : '#1e2130',
                borderRadius: '3px 3px 0 0',
                transition: 'height 0.3s ease',
              }} />
              {entries.length <= 15 && (
                <p style={{ fontSize: '0.55rem', color: '#555', transform: 'rotate(-40deg)', whiteSpace: 'nowrap', marginTop: '2px' }}>
                  {label}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderStatusDonut({ counts }) {
  const COLORS = { pending: '#f0b429', confirmed: '#3ecf8e', shipped: '#5b9bd5', delivered: '#48bb78', cancelled: '#fc8181' };
  const total  = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  let offset   = 0;
  const r = 40, circ = 2 * Math.PI * r;

  return (
    <div style={{ display: 'flex', gap: '2rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <svg width={100} height={100} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={r} fill="none" stroke="#1e2130" strokeWidth={14} />
        {Object.entries(counts).map(([status, count]) => {
          const frac  = count / total;
          const dash  = frac * circ;
          const el = (
            <circle key={status} cx={50} cy={50} r={r}
              fill="none" stroke={COLORS[status] || '#555'} strokeWidth={14}
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dasharray 0.6s ease' }}
            />
          );
          offset += dash;
          return el;
        })}
        <text x={50} y={55} textAnchor="middle" fill="#fff" fontSize={15} fontWeight={700}>
          {total}
        </text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {Object.entries(counts).map(([status, count]) => (
          <div key={status} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: COLORS[status] || '#555', flexShrink: 0 }} />
            <span style={{ fontSize: '0.78rem', color: '#9aa3b2', textTransform: 'capitalize', width: '70px' }}>{status}</span>
            <span style={{ fontSize: '0.78rem', color: '#fff', fontWeight: 600 }}>{count}</span>
            <span style={{ fontSize: '0.7rem', color: '#555' }}>({Math.round((count / total) * 100)}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats]           = useState(null);
  const [recentOrders, setRecent]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [newOrderPing, setNewOrderPing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [s, o] = await Promise.all([
      getAdminStats(),
      adminGetOrders({ limit: 8 }),
    ]);
    setStats(s);
    setRecent(o.data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // Real-time subscription — new orders
  useEffect(() => {
    const channel = supabase
      .channel('admin-orders-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (payload) => {
        setNewOrderPing(true);
        setRecent(prev => [payload.new, ...prev].slice(0, 8));
        setStats(prev => prev ? { ...prev, totalOrders: prev.totalOrders + 1, todayOrders: prev.todayOrders + 1 } : prev);
        setTimeout(() => setNewOrderPing(false), 4000);
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <RefreshCw size={28} style={{ animation: 'spin 0.8s linear infinite', color: '#C94F6B' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>Dashboard</h1>
          <p style={{ color: '#666', fontSize: '0.82rem' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          {newOrderPing && (
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.5rem 1rem', borderRadius: '20px',
              background: '#1a2a10', color: '#48bb78', fontSize: '0.78rem', fontWeight: 600,
              animation: 'fadeIn 0.3s ease',
            }}>
              🎉 New Order!
            </span>
          )}
          <button onClick={load} style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.5rem 1rem', borderRadius: '8px',
            background: '#1e2130', color: '#9aa3b2',
            border: 'none', cursor: 'pointer', fontSize: '0.8rem',
            transition: 'background 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#252a3a'}
          onMouseLeave={e => e.currentTarget.style.background = '#1e2130'}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <KpiCard icon={IndianRupee}  label="Total Revenue"    value={formatPrice(stats.totalRevenue)}  sub={`Today: ${formatPrice(stats.todayRevenue)}`} color="#C94F6B" />
        <KpiCard icon={ShoppingBag}  label="Total Orders"     value={stats.totalOrders}                sub={`Today: ${stats.todayOrders}`}               color="#5b9bd5" link="/admin/orders" />
        <KpiCard icon={Package}      label="Active Products"  value={`${stats.activeProducts}/${stats.totalProducts}`} sub="products in catalog" color="#3ecf8e" link="/admin/products" />
        <KpiCard icon={Users}        label="Customers"        value={stats.totalCustomers}             sub="registered accounts"                          color="#f0b429" link="/admin/customers" />
        <KpiCard icon={Mail}         label="Subscribers"      value={stats.totalSubscribers}           sub="newsletter"                                   color="#a78bfa" link="/admin/newsletter" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '1.25rem', marginBottom: '1.75rem' }} className="admin-charts-grid">

        {/* Revenue chart */}
        <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', padding: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: '0.2rem' }}>Revenue — Last 30 Days</h2>
              <p style={{ fontSize: '0.72rem', color: '#666' }}>Cancelled orders excluded</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#C94F6B' }} />
              <span style={{ fontSize: '0.7rem', color: '#666' }}>Today</span>
              <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#3b4a6b', marginLeft: '0.5rem' }} />
              <span style={{ fontSize: '0.7rem', color: '#666' }}>Past days</span>
            </div>
          </div>
          <RevenueChart data={stats.revenueByDay} />
        </div>

        {/* Status donut */}
        <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: '1.25rem' }}>Order Status</h2>
          {Object.keys(stats.statusCounts).length === 0 ? (
            <p style={{ color: '#666', fontSize: '0.82rem' }}>No orders yet</p>
          ) : (
            <OrderStatusDonut counts={stats.statusCounts} />
          )}
        </div>
      </div>

      {/* Recent orders */}
      <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>Recent Orders</h2>
          <Link to="/admin/orders" style={{
            display: 'flex', alignItems: 'center', gap: '0.3rem',
            fontSize: '0.78rem', color: '#C94F6B', textDecoration: 'none',
          }}>
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#555' }}>
            <ShoppingBag size={36} style={{ marginBottom: '1rem', opacity: 0.4 }} />
            <p>No orders yet</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #1e2130' }}>
                  {['Order ID', 'Customer', 'Date', 'Amount', 'Payment', 'Status'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '0.6rem 0.75rem', color: '#555', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #1a1c25', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#161820'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '0.75rem', fontFamily: 'monospace', color: '#9aa3b2' }}>
                      #{order.id?.slice(0, 8).toUpperCase()}
                    </td>
                    <td style={{ padding: '0.75rem', color: '#e8e8e8', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {order.customer_name}
                    </td>
                    <td style={{ padding: '0.75rem', color: '#666', whiteSpace: 'nowrap' }}>
                      {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td style={{ padding: '0.75rem', color: '#C94F6B', fontWeight: 600 }}>
                      {formatPrice(order.grand_total)}
                    </td>
                    <td style={{ padding: '0.75rem', color: '#9aa3b2', textTransform: 'capitalize' }}>
                      {order.payment_method}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
        @keyframes spin   { to { transform: rotate(360deg); } }
        @media (max-width: 900px) {
          .admin-charts-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
