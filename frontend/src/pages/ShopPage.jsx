import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, ArrowRight, RefreshCw } from 'lucide-react';
import ProductCard from '../components/shared/ProductCard';
import ProductCardSkeleton from '../components/shared/ProductCardSkeleton';
import { TiltCard3D } from '../components/shared/Interactive3D';
import { categories } from '../data/products';
import { useProducts } from '../hooks/useProducts';
import useReveal from '../hooks/useReveal';

const sortOptions = [
  { label: 'Featured',         value: 'featured'   },
  { label: 'Newest First',     value: 'new'         },
  { label: 'Price: Low → High', value: 'price-asc' },
  { label: 'Price: High → Low', value: 'price-desc' },
];

const allCategories = [{ id: 'all', label: 'All', icon: '✦', subtitle: 'Browse every piece in our collection' }, ...categories];

export default function ShopPage() {
  useReveal();
  const [searchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort]                     = useState('featured');

  // Sync category from URL whenever searchParams change (e.g. clicking nav dropdown links)
  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const { products, loading, error, usingFallback, refetch } = useProducts({
    category: activeCategory === 'all' ? null : activeCategory,
    sort,
  });

  const activeCat = allCategories.find(c => c.id === activeCategory);

  return (
    <div className="page-enter" style={{ paddingTop: '136px' }}>

      {/* ── Page Meta ── */}
      <title>Shop — Vibhinta Finery</title>

      {/* ── Hero Banner ── */}
      <div style={{ background: 'var(--charcoal)', padding: '4rem 0 3.5rem', borderBottom: '1px solid rgba(201,79,107,0.2)' }}>
        <div className="container">
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '2rem', fontSize: '0.7rem', letterSpacing: '0.1em', color: 'rgba(250,248,243,0.35)' }}>
            <Link to="/" style={{ color: 'inherit' }}>Home</Link>
            <span>/</span>
            <span style={{ color: 'var(--brand-light)' }}>Collections</span>
          </div>
          <span className="eyebrow" style={{ marginBottom: '1rem', color: 'var(--brand-light)' }}>Vibhinta Finery</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', color: 'white', fontWeight: 300, fontStyle: 'italic' }}>
            {activeCat?.label === 'All' ? 'All Collections' : (activeCat?.label || 'All Collections')}
          </h1>
          {activeCat?.subtitle && (
            <p style={{ color: 'rgba(250,248,243,0.45)', marginTop: '0.75rem', fontSize: '0.9rem' }}>
              {activeCat.subtitle}
            </p>
          )}
        </div>
      </div>

      {/* ── Category Tabs ── */}
      <div style={{ background: 'var(--ivory)', borderBottom: '1px solid var(--border)', position: 'sticky', top: '136px', zIndex: 50 }}>
        <div className="container" style={{ overflowX: 'auto', scrollbarWidth: 'none' }}>
          <div style={{ display: 'flex', gap: 0, minWidth: 'max-content' }}>
            {allCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                style={{
                  padding: '1rem 1.5rem',
                  fontFamily: 'var(--font-sans)', fontSize: '0.68rem',
                  letterSpacing: '0.14em', textTransform: 'uppercase',
                  fontWeight: 500, cursor: 'pointer', border: 'none',
                  background: 'none',
                  color: activeCategory === cat.id ? 'var(--brand)' : 'var(--text-muted)',
                  borderBottom: activeCategory === cat.id ? '2px solid var(--brand)' : '2px solid transparent',
                  transition: 'all 0.25s', whiteSpace: 'nowrap',
                }}
              >
                {cat.icon} {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Toolbar ── */}
      <div style={{ background: 'var(--ivory-warm)', padding: '0.85rem 0', borderBottom: '1px solid var(--border)' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {loading ? (
                <span style={{ display: 'inline-block', width: '60px', height: '14px', background: 'var(--ivory-deep)', borderRadius: '2px' }} />
              ) : (
                <><span style={{ color: 'var(--charcoal)', fontWeight: 600 }}>{products.length}</span> pieces</>
              )}
            </p>
            {usingFallback && (
              <span style={{ fontSize: '0.62rem', color: 'var(--brand)', fontFamily: 'var(--font-caps)', letterSpacing: '0.1em' }}>
                · offline mode
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <SlidersHorizontal size={14} color="var(--text-muted)" />
            <span style={{ fontSize: '0.7rem', letterSpacing: '0.1em', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Sort:</span>
            <div style={{ position: 'relative' }}>
              <select value={sort} onChange={e => setSort(e.target.value)} style={{
                appearance: 'none', padding: '0.4rem 1.8rem 0.4rem 0.8rem',
                border: '1px solid var(--border)', borderRadius: 0,
                fontSize: '0.75rem', background: 'var(--ivory)',
                color: 'var(--text-primary)', cursor: 'pointer',
              }}>
                {sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={12} style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)' }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Error Banner ── */}
      {error && !usingFallback && (
        <div style={{ background: 'var(--brand-pale)', padding: '0.75rem 0', borderBottom: '1px solid var(--brand-light)' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.8rem', color: 'var(--brand-deep)' }}>
            <span>⚠️ Could not load live products.</span>
            <button onClick={refetch} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--brand)', fontWeight: 600, cursor: 'pointer' }}>
              <RefreshCw size={12} /> Retry
            </button>
          </div>
        </div>
      )}

      {/* ── Product Grid ── */}
      <section className="section" style={{ background: 'var(--ivory)' }}>
        <div className="container">
          {loading ? (
            <div className="product-grid">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '6rem 0' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '1rem' }}>
                No pieces found
              </h3>
              <button onClick={() => setActiveCategory('all')} className="btn btn-outline" style={{ marginTop: '1rem' }}>
                View All Collections
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map(p => (
                <TiltCard3D key={p.id} intensity={8}>
                  <ProductCard product={p} />
                </TiltCard3D>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Instagram CTA ── */}
      <section style={{ background: 'var(--ivory-warm)', padding: '5rem 0', borderTop: '1px solid var(--border)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="brand-rule brand-rule-center" />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--brand)', fontStyle: 'italic', marginBottom: '1.25rem' }}>
            Can't find what you're looking for?
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', maxWidth: '420px', margin: '0 auto 2rem' }}>
            Slide into our DMs at <strong>@vibhinta.finery</strong> or check our latest reels for new drops!
          </p>
          <a href="https://www.instagram.com/vibhinta.finery/" target="_blank" rel="noopener noreferrer" className="btn btn-brand">
            Shop on Instagram <ArrowRight size={15} />
          </a>
        </div>
      </section>
    </div>
  );
}
