import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Copy, Check, RefreshCw, X, AlertCircle } from 'lucide-react';
import { adminGetPromos, adminUpsertPromo, adminDeletePromo } from '../../lib/supabase';

const EMPTY = { code: '', discount_pct: 10, max_uses: '', valid_from: '', valid_until: '', is_active: true };

function PromoModal({ promo, onSave, onClose }) {
  const [form, setForm]   = useState(promo || EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.code.trim()) return setError('Code is required');
    if (!form.discount_pct || form.discount_pct < 1 || form.discount_pct > 100) return setError('Discount must be 1–100%');
    setSaving(true);
    const { error: err } = await adminUpsertPromo(form);
    setSaving(false);
    if (err) return setError(err.message);
    onSave();
  };

  const inputStyle = { width: '100%', padding: '0.6rem 0.75rem', background: '#0f1117', border: '1px solid #2d3148', borderRadius: '8px', color: '#e8e8e8', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' };
  const labelStyle = { fontSize: '0.72rem', color: '#666', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '14px', width: '100%', maxWidth: '480px', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>{promo?.id ? 'Edit Promo Code' : 'New Promo Code'}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}><X size={20} /></button>
        </div>
        {error && <div style={{ background: '#2a1010', border: '1px solid #fc8181', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: '#fc8181', fontSize: '0.82rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}><AlertCircle size={14} />{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={labelStyle}>Code *</label>
              <input style={{ ...inputStyle, textTransform: 'uppercase', fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.1em' }} value={form.code} onChange={set('code')} placeholder="SUMMER25" />
            </div>
            <div>
              <label style={labelStyle}>Discount %  *</label>
              <input style={inputStyle} type="number" min={1} max={100} value={form.discount_pct} onChange={set('discount_pct')} />
            </div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Max Uses (blank = unlimited)</label>
            <input style={inputStyle} type="number" min={1} value={form.max_uses} onChange={set('max_uses')} placeholder="100" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Valid From</label>
              <input style={inputStyle} type="datetime-local" value={form.valid_from} onChange={set('valid_from')} />
            </div>
            <div>
              <label style={labelStyle}>Valid Until</label>
              <input style={inputStyle} type="datetime-local" value={form.valid_until} onChange={set('valid_until')} />
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button type="button" onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))} style={{
              width: '38px', height: '22px', borderRadius: '11px', border: 'none', cursor: 'pointer',
              background: form.is_active ? '#3ecf8e' : '#2d3148', position: 'relative', transition: 'background 0.2s',
            }}>
              <div style={{ position: 'absolute', top: '4px', left: form.is_active ? '18px' : '4px', width: '14px', height: '14px', borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
            </button>
            <span style={{ fontSize: '0.82rem', color: form.is_active ? '#3ecf8e' : '#666' }}>{form.is_active ? 'Active' : 'Inactive'}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={{ padding: '0.65rem 1.25rem', background: '#1e2130', border: '1px solid #2d3148', borderRadius: '8px', color: '#9aa3b2', cursor: 'pointer', fontSize: '0.85rem' }}>Cancel</button>
            <button type="submit" disabled={saving} style={{ padding: '0.65rem 1.5rem', background: saving ? '#666' : '#C94F6B', border: 'none', borderRadius: '8px', color: '#fff', cursor: saving ? 'not-allowed' : 'pointer', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {saving ? <RefreshCw size={14} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Check size={14} />}
              {saving ? 'Saving…' : 'Save Code'}
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const handle = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button onClick={handle} title="Copy code" style={{ background: 'none', border: 'none', cursor: 'pointer', color: copied ? '#3ecf8e' : '#555', display: 'flex', padding: '0.2rem' }}>
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </button>
  );
}

export default function AdminPromoCodes() {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data } = await adminGetPromos();
    setPromos(data ?? []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Delete promo code "${code}"?`)) return;
    await adminDeletePromo(id);
    setPromos(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>Promo Codes</h1>
          <p style={{ color: '#666', fontSize: '0.82rem' }}>{promos.filter(p => p.is_active).length} active codes</p>
        </div>
        <button onClick={() => setEditing({ ...EMPTY })} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.25rem', background: '#C94F6B', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
          <Plus size={16} /> New Code
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
        {loading ? (
          <div style={{ gridColumn: '1/-1', display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', color: '#C94F6B' }} />
          </div>
        ) : promos.length === 0 ? (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '4rem', color: '#555' }}>No promo codes yet</div>
        ) : promos.map(p => {
          const usedPct = p.max_uses ? Math.min((p.current_uses / p.max_uses) * 100, 100) : null;
          const expired = p.valid_until && new Date(p.valid_until) < new Date();
          return (
            <div key={p.id} style={{
              background: '#13151e', border: `1px solid ${p.is_active && !expired ? '#1e2130' : '#2a1010'}`,
              borderRadius: '12px', padding: '1.25rem',
              opacity: p.is_active && !expired ? 1 : 0.7,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: '1.1rem', color: '#fff', letterSpacing: '0.1em' }}>{p.code}</span>
                  <CopyBtn text={p.code} />
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button onClick={() => setEditing(p)} style={{ background: '#1e2130', border: '1px solid #2d3148', borderRadius: '6px', color: '#9aa3b2', cursor: 'pointer', padding: '0.3rem 0.6rem', display: 'flex' }}>
                    <Edit2 size={13} />
                  </button>
                  <button onClick={() => handleDelete(p.id, p.code)} style={{ background: '#2a1010', border: '1px solid #fc8181', borderRadius: '6px', color: '#fc8181', cursor: 'pointer', padding: '0.3rem 0.6rem', display: 'flex' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
                <span style={{ background: '#C94F6B20', color: '#C94F6B', padding: '3px 10px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: 700 }}>{p.discount_pct}% OFF</span>
                <span style={{ background: p.is_active && !expired ? '#102520' : '#2a1010', color: p.is_active && !expired ? '#3ecf8e' : '#fc8181', padding: '3px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 600 }}>
                  {expired ? 'Expired' : p.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div style={{ fontSize: '0.75rem', color: '#555', marginBottom: '0.75rem', lineHeight: 1.8 }}>
                <div>Uses: <span style={{ color: '#9aa3b2' }}>{p.current_uses}{p.max_uses ? ` / ${p.max_uses}` : ' (unlimited)'}</span></div>
                {p.valid_from  && <div>From: <span style={{ color: '#9aa3b2' }}>{new Date(p.valid_from).toLocaleDateString('en-IN')}</span></div>}
                {p.valid_until && <div>Until: <span style={{ color: expired ? '#fc8181' : '#9aa3b2' }}>{new Date(p.valid_until).toLocaleDateString('en-IN')}</span></div>}
              </div>

              {usedPct !== null && (
                <div style={{ height: '4px', background: '#1e2130', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${usedPct}%`, background: usedPct >= 90 ? '#fc8181' : '#3ecf8e', transition: 'width 0.5s ease', borderRadius: '2px' }} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {editing !== null && (
        <PromoModal promo={editing.id ? editing : null} onSave={() => { setEditing(null); load(); }} onClose={() => setEditing(null)} />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
