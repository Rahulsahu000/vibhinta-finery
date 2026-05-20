import React, { useState, useEffect, useCallback } from 'react';
import { Search, Download, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, RefreshCw, Bell } from 'lucide-react';
import { adminGetOrders, adminUpdateOrderStatus, supabase } from '../../lib/supabase';
import { formatPrice } from '../../data/products';

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLOR = {
  pending:   { bg: '#2a2310', text: '#f0b429' },
  confirmed: { bg: '#102520', text: '#3ecf8e' },
  shipped:   { bg: '#0e1e30', text: '#5b9bd5' },
  delivered: { bg: '#122010', text: '#48bb78' },
  cancelled: { bg: '#2a1010', text: '#fc8181' },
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
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: c.text }} />
      {status}
    </span>
  );
}

function StatusSelect({ orderId, current, onUpdate }) {
  const [val, setVal] = useState(current);
  const [saving, setSaving] = useState(false);

  const handleChange = async (e) => {
    const newStatus = e.target.value;
    setVal(newStatus);
    setSaving(true);
    await adminUpdateOrderStatus(orderId, newStatus);
    onUpdate(orderId, newStatus);
    setSaving(false);
  };

  return (
    <select
      value={val}
      onChange={handleChange}
      disabled={saving}
      style={{
        background: '#1e2130', color: '#e8e8e8', border: '1px solid #2d3148',
        borderRadius: '6px', padding: '0.35rem 0.6rem', fontSize: '0.78rem',
        cursor: 'pointer', outline: 'none', opacity: saving ? 0.6 : 1,
      }}
    >
      {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
    </select>
  );
}

function exportCSV(orders) {
  const rows = [
    ['Order ID', 'Date', 'Customer', 'Email', 'Phone', 'City', 'State', 'Payment', 'Subtotal', 'Shipping', 'Discount', 'Total', 'Status'],
    ...orders.map(o => [
      o.id, new Date(o.created_at).toISOString().slice(0, 10),
      o.customer_name, o.customer_email, o.customer_phone,
      o.delivery_city, o.delivery_state, o.payment_method,
      o.subtotal, o.shipping_charge, o.discount_amount, o.grand_total, o.status,
    ]),
  ];
  const csv = rows.map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a'); a.href = url; a.download = 'orders.csv'; a.click();
  URL.revokeObjectURL(url);
}

export default function AdminOrders() {
  const [orders, setOrders]         = useState([]);
  const [total, setTotal]           = useState(0);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(0);
  const [statusFilter, setStatus]   = useState('');
  const [search, setSearch]         = useState('');
  const [debouncedSearch, setDeb]   = useState('');
  const [expanded, setExpanded]     = useState(null);
  const [newPing, setNewPing]       = useState(false);
  const LIMIT = 25;

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDeb(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, count } = await adminGetOrders({ page, limit: LIMIT, status: statusFilter || null, search: debouncedSearch });
    setOrders(data);
    setTotal(count);
    setLoading(false);
  }, [page, statusFilter, debouncedSearch]);

  useEffect(() => { setPage(0); }, [statusFilter, debouncedSearch]);
  useEffect(() => { load(); }, [load]);

  // Realtime — new orders
  useEffect(() => {
    const ch = supabase.channel('admin-orders-page')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, () => {
        setNewPing(true);
        setTimeout(() => setNewPing(false), 5000);
      })
      .subscribe();
    return () => supabase.removeChannel(ch);
  }, []);

  const handleUpdate = (id, status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>Orders</h1>
          <p style={{ color: '#666', fontSize: '0.82rem' }}>{total} total orders</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {newPing && (
            <span style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 0.9rem',
              borderRadius: '20px', background: '#1a2a10', color: '#48bb78', fontSize: '0.75rem', fontWeight: 600,
            }}>
              <Bell size={12} style={{ animation: 'ping 1s infinite' }} /> New order received!
            </span>
          )}
          <button onClick={() => exportCSV(orders)} style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.5rem 1rem', background: '#1e2130', color: '#9aa3b2',
            border: '1px solid #2d3148', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem',
            transition: 'background 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#252a3a'}
          onMouseLeave={e => e.currentTarget.style.background = '#1e2130'}
          >
            <Download size={14} /> Export CSV
          </button>
          <button onClick={load} style={{
            display: 'flex', alignItems: 'center', gap: '0.4rem',
            padding: '0.5rem 1rem', background: '#1e2130', color: '#9aa3b2',
            border: '1px solid #2d3148', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem',
          }}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '220px' }}>
          <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#555' }} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or email…"
            style={{
              width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem',
              background: '#13151e', border: '1px solid #2d3148', borderRadius: '8px',
              color: '#e8e8e8', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box',
            }}
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatus(e.target.value)}
          style={{
            padding: '0.6rem 0.9rem', background: '#13151e', border: '1px solid #2d3148',
            borderRadius: '8px', color: '#e8e8e8', fontSize: '0.85rem', outline: 'none',
          }}
        >
          <option value="">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {/* Table */}
      <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '12px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', color: '#C94F6B' }} />
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#555' }}>No orders found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
            <thead style={{ borderBottom: '1px solid #1e2130' }}>
              <tr>
                {['', 'Order ID', 'Customer', 'Date', 'Amount', 'Payment', 'Status', 'Update Status'].map(h => (
                  <th key={h} style={{ padding: '0.75rem', textAlign: 'left', color: '#555', fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(order => {
                const isExp = expanded === order.id;
                return (
                  <React.Fragment key={order.id}>
                    <tr style={{ borderBottom: '1px solid #1a1c25', background: isExp ? '#161820' : 'transparent', transition: 'background 0.15s' }}>
                      <td style={{ padding: '0.75rem', width: '36px' }}>
                        <button
                          onClick={() => setExpanded(isExp ? null : order.id)}
                          style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', display: 'flex' }}
                        >
                          {isExp ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                        </button>
                      </td>
                      <td style={{ padding: '0.75rem', fontFamily: 'monospace', color: '#9aa3b2', whiteSpace: 'nowrap' }}>
                        #{order.id?.slice(0, 8).toUpperCase()}
                      </td>
                      <td style={{ padding: '0.75rem', maxWidth: '180px' }}>
                        <p style={{ color: '#e8e8e8', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.customer_name}</p>
                        <p style={{ color: '#555', fontSize: '0.72rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.customer_email}</p>
                      </td>
                      <td style={{ padding: '0.75rem', color: '#666', whiteSpace: 'nowrap' }}>
                        {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td style={{ padding: '0.75rem', color: '#C94F6B', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {formatPrice(order.grand_total)}
                      </td>
                      <td style={{ padding: '0.75rem', color: '#9aa3b2', textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                        {order.payment_method}
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <StatusBadge status={order.status} />
                      </td>
                      <td style={{ padding: '0.75rem' }}>
                        <StatusSelect orderId={order.id} current={order.status} onUpdate={handleUpdate} />
                      </td>
                    </tr>
                    {isExp && (
                      <tr style={{ background: '#0f1117', borderBottom: '1px solid #1a1c25' }}>
                        <td colSpan={8} style={{ padding: '1rem 1.5rem' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1rem' }}>
                            <div>
                              <p style={{ color: '#555', fontSize: '0.7rem', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Delivery Address</p>
                              <p style={{ color: '#9aa3b2', fontSize: '0.82rem', lineHeight: 1.6 }}>
                                {order.delivery_address}<br />
                                {order.delivery_city}, {order.delivery_state} — {order.delivery_pincode}
                              </p>
                              <p style={{ color: '#9aa3b2', fontSize: '0.82rem', marginTop: '0.35rem' }}>📞 {order.customer_phone}</p>
                            </div>
                            <div>
                              <p style={{ color: '#555', fontSize: '0.7rem', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Financials</p>
                              <div style={{ fontSize: '0.82rem', color: '#9aa3b2', lineHeight: 2 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '200px' }}>
                                  <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '200px' }}>
                                  <span>Shipping</span><span>{formatPrice(order.shipping_charge)}</span>
                                </div>
                                {order.discount_amount > 0 && (
                                  <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '200px', color: '#48bb78' }}>
                                    <span>Discount {order.promo_code && `(${order.promo_code})`}</span>
                                    <span>-{formatPrice(order.discount_amount)}</span>
                                  </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '200px', color: '#C94F6B', fontWeight: 700 }}>
                                  <span>Total</span><span>{formatPrice(order.grand_total)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                          <p style={{ color: '#555', fontSize: '0.7rem', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Items</p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {(order.order_items ?? []).map(item => (
                              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: '#13151e', padding: '0.6rem', borderRadius: '8px' }}>
                                {item.image_url && <img src={item.image_url} alt="" style={{ width: '40px', height: '50px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }} />}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <p style={{ color: '#e8e8e8', fontSize: '0.82rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.product_name}</p>
                                  <p style={{ color: '#555', fontSize: '0.72rem' }}>Qty: {item.qty}{item.selected_size ? ` · Size: ${item.selected_size}` : ''}</p>
                                </div>
                                <p style={{ color: '#C94F6B', fontWeight: 600, fontSize: '0.85rem', flexShrink: 0 }}>{formatPrice(item.line_total)}</p>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          <p style={{ color: '#666', fontSize: '0.78rem' }}>
            Showing {page * LIMIT + 1}–{Math.min((page + 1) * LIMIT, total)} of {total}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0} style={{
              padding: '0.5rem 0.85rem', background: '#1e2130', border: '1px solid #2d3148',
              borderRadius: '6px', color: page === 0 ? '#444' : '#9aa3b2', cursor: page === 0 ? 'not-allowed' : 'pointer',
            }}><ChevronLeft size={15} /></button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + Math.max(0, page - 2)).filter(p => p < totalPages).map(p => (
              <button key={p} onClick={() => setPage(p)} style={{
                padding: '0.5rem 0.85rem', background: p === page ? '#C94F6B' : '#1e2130',
                border: '1px solid #2d3148', borderRadius: '6px', color: p === page ? '#fff' : '#9aa3b2', cursor: 'pointer', fontWeight: p === page ? 700 : 400,
              }}>{p + 1}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1} style={{
              padding: '0.5rem 0.85rem', background: '#1e2130', border: '1px solid #2d3148',
              borderRadius: '6px', color: page >= totalPages - 1 ? '#444' : '#9aa3b2', cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
            }}><ChevronRight size={15} /></button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes ping { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .spin { animation: spin 0.8s linear infinite; }
      `}</style>
    </div>
  );
}
