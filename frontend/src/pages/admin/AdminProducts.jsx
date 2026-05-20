import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2, Search, Eye, EyeOff, Star, Sparkles, RefreshCw, X, Check, AlertCircle } from 'lucide-react';
import { adminGetProducts, adminUpsertProduct, adminDeleteProduct } from '../../lib/supabase';
import { formatPrice, categories } from '../../data/products';

const EMPTY_PRODUCT = {
  id: '', name: '', category: 'kurti', subcategory: '', price: '', originalPrice: '',
  badge: '', image: '', images: [], sizes: ['S', 'M', 'L', 'XL'],
  material: '', description: '', careInstructions: '', instaRefUrl: '', videoUrl: '',
  featured: false, isNew: false, isActive: true,
};
const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'Free Size'];

function Toggle({ value, onChange, label, color = '#3ecf8e' }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        background: 'none', border: 'none', cursor: 'pointer', padding: 0,
        fontSize: '0.78rem', color: value ? color : '#666',
        transition: 'color 0.2s',
      }}
    >
      <div style={{
        width: '32px', height: '18px', borderRadius: '9px',
        background: value ? color : '#2d3148', position: 'relative',
        transition: 'background 0.2s', flexShrink: 0,
      }}>
        <div style={{
          position: 'absolute', top: '3px',
          left: value ? '16px' : '3px',
          width: '12px', height: '12px', borderRadius: '50%',
          background: '#fff', transition: 'left 0.2s',
        }} />
      </div>
      {label}
    </button>
  );
}

function ProductModal({ product, onSave, onClose }) {
  const [form, setForm]       = useState(product || EMPTY_PRODUCT);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [sizesStr, setSizesStr] = useState((product?.sizes || ['S','M','L','XL']).join(', '));
  const [imgsStr, setImgsStr]   = useState((product?.images || []).join('\n'));

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.id.trim()) return setError('Product ID is required');
    if (!form.name.trim()) return setError('Product name is required');
    if (!form.price) return setError('Price is required');
    if (!form.image.trim()) return setError('Image URL is required');

    setSaving(true);
    const sizes  = sizesStr.split(',').map(s => s.trim()).filter(Boolean);
    const images = imgsStr.split('\n').map(s => s.trim()).filter(Boolean);
    const { error: err } = await adminUpsertProduct({ ...form, sizes, images });
    setSaving(false);
    if (err) return setError(err.message);
    onSave();
  };

  const inputStyle = {
    width: '100%', padding: '0.6rem 0.75rem', background: '#0f1117',
    border: '1px solid #2d3148', borderRadius: '8px', color: '#e8e8e8',
    fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };
  const labelStyle = { fontSize: '0.72rem', color: '#666', marginBottom: '0.35rem', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block' };

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      zIndex: 2000, display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      overflowY: 'auto', padding: '2rem 1rem',
    }}>
      <div style={{ background: '#13151e', border: '1px solid #1e2130', borderRadius: '14px', width: '100%', maxWidth: '680px', padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>
            {product?.id ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#2a1010', border: '1px solid #fc8181', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: '#fc8181', fontSize: '0.82rem' }}>
            <AlertCircle size={15} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={labelStyle}>Product ID *</label>
              <input style={inputStyle} value={form.id} onChange={set('id')} placeholder="e.g. k5" disabled={!!product?.id} />
              {!product?.id && <p style={{ fontSize: '0.65rem', color: '#555', marginTop: '0.25rem' }}>Short unique ID (cannot change later)</p>}
            </div>
            <div>
              <label style={labelStyle}>Category *</label>
              <select style={{ ...inputStyle }} value={form.category} onChange={set('category')}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Product Name *</label>
            <input style={inputStyle} value={form.name} onChange={set('name')} placeholder="e.g. Floral Cotton Short Kurti — Blush Pink" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={labelStyle}>Price (₹) *</label>
              <input style={inputStyle} type="number" value={form.price} onChange={set('price')} placeholder="450" />
            </div>
            <div>
              <label style={labelStyle}>Original Price (₹)</label>
              <input style={inputStyle} type="number" value={form.originalPrice} onChange={set('originalPrice')} placeholder="599" />
            </div>
            <div>
              <label style={labelStyle}>Badge</label>
              <input style={inputStyle} value={form.badge} onChange={set('badge')} placeholder="Bestseller" />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Main Image URL *</label>
            <input style={inputStyle} value={form.image} onChange={set('image')} placeholder="https://…" />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Additional Image URLs (one per line)</label>
            <textarea
              style={{ ...inputStyle, minHeight: '70px', resize: 'vertical', fontFamily: 'monospace' }}
              value={imgsStr}
              onChange={e => setImgsStr(e.target.value)}
              placeholder="https://…&#10;https://…"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={labelStyle}>Subcategory</label>
              <input style={inputStyle} value={form.subcategory} onChange={set('subcategory')} placeholder="Short Kurtis" />
            </div>
            <div>
              <label style={labelStyle}>Material</label>
              <input style={inputStyle} value={form.material} onChange={set('material')} placeholder="Pure Cotton" />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Sizes (comma-separated)</label>
            <input style={inputStyle} value={sizesStr} onChange={e => setSizesStr(e.target.value)} placeholder="S, M, L, XL, 2XL" />
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
              {SIZE_OPTIONS.map(s => (
                <button key={s} type="button" onClick={() => {
                  const arr = sizesStr.split(',').map(x => x.trim()).filter(Boolean);
                  setSizesStr(arr.includes(s) ? arr.filter(x => x !== s).join(', ') : [...arr, s].join(', '));
                }} style={{
                  padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', cursor: 'pointer',
                  background: sizesStr.includes(s) ? '#C94F6B20' : '#1e2130',
                  border: `1px solid ${sizesStr.includes(s) ? '#C94F6B' : '#2d3148'}`,
                  color: sizesStr.includes(s) ? '#C94F6B' : '#666',
                }}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Description</label>
            <textarea style={{ ...inputStyle, minHeight: '80px', resize: 'vertical' }} value={form.description} onChange={set('description')} />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Care Instructions</label>
            <input style={inputStyle} value={form.careInstructions} onChange={set('careInstructions')} placeholder="Machine wash cold · Hang dry" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label style={labelStyle}>Instagram Reel URL</label>
              <input style={inputStyle} value={form.instaRefUrl} onChange={set('instaRefUrl')} placeholder="https://instagram.com/reel/…" />
            </div>
            <div>
              <label style={labelStyle}>Video URL</label>
              <input style={inputStyle} value={form.videoUrl} onChange={set('videoUrl')} placeholder="/assets/videos/reel-1.mp4" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <Toggle value={form.isActive}  onChange={v => setForm(f => ({ ...f, isActive: v }))}  label="Active"   color="#3ecf8e" />
            <Toggle value={form.featured}  onChange={v => setForm(f => ({ ...f, featured: v }))}  label="Featured" color="#f0b429" />
            <Toggle value={form.isNew}     onChange={v => setForm(f => ({ ...f, isNew: v }))}      label="New"      color="#a78bfa" />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={onClose} style={{
              padding: '0.65rem 1.25rem', background: '#1e2130', border: '1px solid #2d3148',
              borderRadius: '8px', color: '#9aa3b2', cursor: 'pointer', fontSize: '0.85rem',
            }}>Cancel</button>
            <button type="submit" disabled={saving} style={{
              padding: '0.65rem 1.5rem', background: saving ? '#666' : '#C94F6B',
              border: 'none', borderRadius: '8px', color: '#fff', cursor: saving ? 'not-allowed' : 'pointer',
              fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem',
            }}>
              {saving ? <RefreshCw size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Check size={15} />}
              {saving ? 'Saving…' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function AdminProducts() {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [catFilter, setCat]       = useState('');
  const [statusFilter, setStatus] = useState('all');
  const [editing, setEditing]     = useState(null); // null | EMPTY_PRODUCT | product
  const [deleting, setDeleting]   = useState(null);
  const [view, setView]           = useState('grid'); // grid | table

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await adminGetProducts();
    setProducts(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = products.filter(p => {
    if (catFilter && p.category !== catFilter) return false;
    if (statusFilter === 'active'   && !p.is_active) return false;
    if (statusFilter === 'inactive' && p.is_active)  return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete product "${id}"? This cannot be undone.`)) return;
    await adminDeleteProduct(id);
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const handleToggleActive = async (product) => {
    const updated = { ...product, isActive: !product.is_active, image: product.image_url, images: product.image_urls, featured: product.is_featured, isNew: product.is_new, careInstructions: product.care_instructions, originalPrice: product.original_price };
    await adminUpsertProduct(updated);
    setProducts(prev => prev.map(p => p.id === product.id ? { ...p, is_active: !p.is_active } : p));
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: '0.2rem' }}>Products</h1>
          <p style={{ color: '#666', fontSize: '0.82rem' }}>{products.length} total · {products.filter(p => p.is_active).length} active</p>
        </div>
        <button onClick={() => setEditing({ ...EMPTY_PRODUCT })} style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          padding: '0.65rem 1.25rem', background: '#C94F6B', border: 'none',
          borderRadius: '8px', color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600,
          transition: 'opacity 0.2s',
        }}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
          <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#555' }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
            style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem', background: '#13151e', border: '1px solid #2d3148', borderRadius: '8px', color: '#e8e8e8', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <select value={catFilter} onChange={e => setCat(e.target.value)}
          style={{ padding: '0.6rem 0.9rem', background: '#13151e', border: '1px solid #2d3148', borderRadius: '8px', color: '#e8e8e8', fontSize: '0.85rem', outline: 'none' }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatus(e.target.value)}
          style={{ padding: '0.6rem 0.9rem', background: '#13151e', border: '1px solid #2d3148', borderRadius: '8px', color: '#e8e8e8', fontSize: '0.85rem', outline: 'none' }}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button onClick={load} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1rem', background: '#1e2130', border: '1px solid #2d3148', borderRadius: '8px', color: '#9aa3b2', cursor: 'pointer', fontSize: '0.82rem' }}>
          <RefreshCw size={14} />
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem' }}>
          <RefreshCw size={28} style={{ animation: 'spin 0.8s linear infinite', color: '#C94F6B' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '5rem', color: '#555' }}>No products found</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {filtered.map(p => (
            <div key={p.id} style={{
              background: '#13151e', border: `1px solid ${p.is_active ? '#1e2130' : '#2a1010'}`,
              borderRadius: '12px', overflow: 'hidden',
              opacity: p.is_active ? 1 : 0.65,
              transition: 'transform 0.2s, border-color 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'none'}
            >
              <div style={{ position: 'relative', aspectRatio: '3/4', background: '#0f1117', overflow: 'hidden' }}>
                <img src={p.image_url} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.style.opacity = 0} />
                <div style={{ position: 'absolute', top: '0.5rem', left: '0.5rem', display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                  {p.is_featured && <span style={{ background: '#f0b42920', color: '#f0b429', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>★ Featured</span>}
                  {p.is_new     && <span style={{ background: '#a78bfa20', color: '#a78bfa', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>New</span>}
                  {!p.is_active && <span style={{ background: '#2a1010', color: '#fc8181', fontSize: '0.6rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 700 }}>Inactive</span>}
                </div>
              </div>
              <div style={{ padding: '0.85rem' }}>
                <p style={{ fontSize: '0.6rem', color: '#555', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '0.25rem' }}>{p.category}</p>
                <p style={{ fontSize: '0.82rem', color: '#e8e8e8', fontWeight: 500, lineHeight: 1.3, marginBottom: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {p.name}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <span style={{ color: '#C94F6B', fontWeight: 700, fontSize: '0.9rem' }}>{formatPrice(p.price)}</span>
                  {p.original_price && <span style={{ color: '#555', fontSize: '0.75rem', textDecoration: 'line-through' }}>{formatPrice(p.original_price)}</span>}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setEditing({
                    ...p, image: p.image_url, images: p.image_urls || [], featured: p.is_featured,
                    isNew: p.is_new, isActive: p.is_active, originalPrice: p.original_price,
                    careInstructions: p.care_instructions,
                  })} style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem',
                    padding: '0.45rem', background: '#1e2130', border: '1px solid #2d3148',
                    borderRadius: '6px', color: '#9aa3b2', cursor: 'pointer', fontSize: '0.75rem',
                    transition: 'background 0.15s',
                  }}>
                    <Edit2 size={12} /> Edit
                  </button>
                  <button onClick={() => handleToggleActive(p)} title={p.is_active ? 'Deactivate' : 'Activate'} style={{
                    width: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: '#1e2130', border: '1px solid #2d3148', borderRadius: '6px',
                    color: p.is_active ? '#3ecf8e' : '#fc8181', cursor: 'pointer',
                    transition: 'background 0.15s',
                  }}>
                    {p.is_active ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button onClick={() => handleDelete(p.id)} title="Delete" style={{
                    width: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: '#1e2130', border: '1px solid #2d3148', borderRadius: '6px',
                    color: '#fc8181', cursor: 'pointer', transition: 'background 0.15s',
                  }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing !== null && (
        <ProductModal
          product={editing.id ? editing : null}
          onSave={() => { setEditing(null); load(); }}
          onClose={() => setEditing(null)}
        />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
