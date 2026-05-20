import React, { useState, useEffect, useRef } from 'react';
import { X, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { products, formatPrice } from '../../data/products';

const SearchOverlay = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const results = query.length > 1
    ? products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        (p.subcategory && p.subcategory.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 6)
    : [];

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 3000,
      background: 'rgba(253,250,247,0.97)', backdropFilter: 'blur(12px)',
      opacity: isOpen ? 1 : 0,
      pointerEvents: isOpen ? 'all' : 'none',
      transition: 'opacity 0.35s ease',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', paddingTop: '15vh',
    }}>
      <button
        onClick={onClose}
        style={{ position: 'absolute', top: '2rem', right: '2rem', color: 'var(--text-muted)' }}
      >
        <X size={24} />
      </button>

      <p style={{
        fontFamily: 'var(--font-caps)', fontSize: '0.65rem',
        letterSpacing: '0.25em', color: 'var(--brand)', marginBottom: '2rem',
      }}>
        SEARCH VIBHINTA FINERY
      </p>

      <div style={{ position: 'relative', width: '100%', maxWidth: '560px', padding: '0 1.5rem' }}>
        <Search size={18} style={{ position: 'absolute', left: '2.5rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search kurtis, co-ords, dresses…"
          style={{
            width: '100%', padding: '1rem 1rem 1rem 3.2rem',
            border: 'none',
            borderBottom: '2px solid var(--brand)',
            background: 'transparent',
            fontFamily: 'var(--font-display)', fontSize: '1.5rem',
            color: 'var(--charcoal)', outline: 'none',
          }}
        />
      </div>

      {results.length > 0 && (
        <ul style={{ width: '100%', maxWidth: '560px', marginTop: '2rem', padding: '0 1.5rem' }}>
          {results.map(product => (
            <li key={product.id}>
              <Link
                to={`/product/${product.id}`}
                onClick={onClose}
                style={{
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  padding: '1rem 0',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <img
                  src={product.image} alt={product.name}
                  style={{ width: '60px', height: '72px', objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.9rem', color: 'var(--charcoal)', fontWeight: 500, marginBottom: '0.25rem' }}>
                    {product.name}
                  </p>
                  <p style={{ color: 'var(--brand)', fontSize: '0.85rem', fontWeight: 700 }}>
                    {formatPrice(product.price)}
                    {product.originalPrice && (
                      <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', marginLeft: '0.5rem', fontWeight: 400, fontSize: '0.78rem' }}>
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {query.length > 1 && results.length === 0 && (
        <div style={{ marginTop: '3rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
            No results found for "{query}"
          </p>
          <Link to="/shop" onClick={onClose} className="btn btn-outline-brand">
            Browse All Products
          </Link>
        </div>
      )}
    </div>
  );
};

export default SearchOverlay;
