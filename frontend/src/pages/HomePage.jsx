import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Truck, RefreshCw, Shield, Tag, Camera } from 'lucide-react';
import ProductCard from '../components/shared/ProductCard';
import ProductCardSkeleton from '../components/shared/ProductCardSkeleton';
import { Showcase3D, TiltCard3D, FabricWave } from '../components/shared/Interactive3D';
import InstagramReelWall from '../components/home/InstagramReelWall';
import { products as localProducts, INSTAGRAM_URL, REEL_VIDEOS } from '../data/products';
import { subscribeNewsletter } from '../lib/supabase';
import { useProducts } from '../hooks/useProducts';
import useReveal from '../hooks/useReveal';

const CATEGORY_GRID = [
  {
    id: 'kurti',
    label: 'Short Kurtis',
    sub: 'Starting ₹350',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=700&q=85',
    color: 'rgba(201,79,107,0.55)',
  },
  {
    id: 'coord',
    label: 'Co-ord Sets',
    sub: 'S to 3XL · All Sizes',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=700&q=85',
    color: 'rgba(28,24,20,0.55)',
  },
  {
    id: 'dress',
    label: 'Dresses & Tops',
    sub: 'Trendy Western Wear',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=700&q=85',
    color: 'rgba(201,79,107,0.45)',
  },
  {
    id: 'activewear',
    label: 'Activewear',
    sub: 'From ₹270',
    image: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=700&q=85',
    color: 'rgba(28,24,20,0.5)',
  },
  {
    id: 'fusion',
    label: 'Fusion Desi',
    sub: 'Ready-to-Wear',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=700&q=85',
    color: 'rgba(201,79,107,0.6)',
  },
];

const TRUST_ITEMS = [
  { Icon: Truck,     title: 'All-India Delivery',   sub: 'Fast & tracked shipping'   },
  { Icon: Tag,       title: 'Best-Value Prices',     sub: 'Fashion from ₹270'         },
  { Icon: Shield,    title: 'Secure Checkout',       sub: '100% safe payment'         },
  { Icon: Star,      title: 'Loved on Instagram',    sub: '@vibhinta.finery'          },
];

const REVIEWS = [
  { name: 'Priya S.', location: 'Mumbai', rating: 5, text: 'My third order already! The kurtis are so soft and true to size. Packaging was beautiful too! 💗', item: 'Floral Cotton Kurti' },
  { name: 'Ananya R.', location: 'Bangalore', rating: 5, text: 'The Mul cotton co-ord set is exactly as shown. Super comfy, great quality for the price. Will recommend to everyone!', item: 'Mul Cotton Co-ord' },
  { name: 'Rhea M.', location: 'Delhi', rating: 5, text: 'Got the gingham midi dress and I am OBSESSED 😍 Already planning my next order. Fits perfectly.', item: 'Gingham Midi Dress' },
  { name: 'Kavya P.', location: 'Pune', rating: 5, text: 'Stumbled upon their insta and ordered right away. Super fast delivery and the quality is amazing for this price range!', item: 'Lounge Shorts' },
];

const HomePage = () => {
  useReveal();

  const [nlEmail, setNlEmail] = useState('');
  const [nlStatus, setNlStatus] = useState('idle'); // idle | loading | success | error

  // Live data from Supabase
  const { products: featuredProducts, loading: featuredLoading } = useProducts({ sort: 'featured' });
  const { products: newProducts,      loading: newLoading }      = useProducts({ sort: 'new' });

  const featured = featuredLoading
    ? []
    : (featuredProducts.filter(p => p.featured).length > 0
        ? featuredProducts.filter(p => p.featured).slice(0, 4)
        : featuredProducts.slice(0, 4));

  const newArrivals = newLoading
    ? []
    : (newProducts.filter(p => p.new).length > 0
        ? newProducts.filter(p => p.new).slice(0, 4)
        : newProducts.slice(0, 4));

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (!nlEmail) return;
    setNlStatus('loading');
    const { error } = await subscribeNewsletter(nlEmail);
    if (error && error.code !== '23505') {
      setNlStatus('error');
      setTimeout(() => setNlStatus('idle'), 4000);
    } else {
      setNlStatus('success');
      setNlEmail('');
      setTimeout(() => setNlStatus('idle'), 6000);
    }
  };

  return (
    <main>
      {/* ── HERO ── */}
      <section style={{
        position: 'relative',
        minHeight: '92vh',
        background: 'var(--charcoal)',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
      }}>
        {/* BG image */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&q=85)',
          backgroundSize: 'cover', backgroundPosition: 'center top',
          opacity: 0.42,
        }} />

        {/* Gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(105deg, rgba(28,24,20,0.88) 0%, rgba(28,24,20,0.35) 60%, transparent 100%)',
        }} />

        {/* Brand color accent strip */}
        <div style={{
          position: 'absolute', top: 0, left: 0, bottom: 0,
          width: '4px', background: 'var(--brand)',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, padding: '8rem 2rem 5rem' }}>
          <span style={{
            fontFamily: 'var(--font-caps)', fontSize: '0.6rem',
            letterSpacing: '0.3em', color: 'var(--brand-light)',
            display: 'block', marginBottom: '1.5rem',
            animation: 'fadeInUp 0.8s ease forwards',
          }}>
            VIBHINTA FINERY — NEW ARRIVALS 2026
          </span>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(3rem, 8vw, 6.5rem)',
            color: 'white', fontWeight: 500, lineHeight: 1.0,
            marginBottom: '1.5rem', maxWidth: '700px',
            animation: 'fadeInUp 0.9s ease 0.1s both',
          }}>
            Style That Fits<br />
            <span style={{ color: 'var(--brand-light)', fontStyle: 'italic' }}>Every Budget</span>
          </h1>

          <p style={{
            color: 'rgba(255,255,255,0.7)', fontSize: '1rem',
            lineHeight: 1.8, maxWidth: '440px', marginBottom: '2.5rem',
            animation: 'fadeInUp 0.9s ease 0.2s both',
          }}>
            Trending women's fashion — from ₹270. Kurtis, Co-ords, Dresses, Fusion Desi and more. Delivered across all of India.
          </p>

          <div style={{
            display: 'flex', gap: '1rem', flexWrap: 'wrap',
            animation: 'fadeInUp 0.9s ease 0.3s both',
          }}>
            <Link to="/shop" className="btn btn-brand">
              Shop Now <ArrowRight size={14} />
            </Link>
            <Link to="/shop?category=coord" className="btn btn-ghost">
              New Co-ords
            </Link>
          </div>

          {/* Floating price bubble */}
          <div style={{
            position: 'absolute', right: '8%', bottom: '12%',
            background: 'var(--brand)', color: 'white',
            borderRadius: '50%', width: '110px', height: '110px',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            animation: 'scaleIn 1s ease 0.6s both',
            boxShadow: '0 8px 32px rgba(201,79,107,0.4)',
          }}>
            <span style={{ fontFamily: 'var(--font-caps)', fontSize: '0.45rem', letterSpacing: '0.15em', opacity: 0.85 }}>FROM</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, lineHeight: 1 }}>₹270</span>
            <span style={{ fontFamily: 'var(--font-caps)', fontSize: '0.42rem', letterSpacing: '0.1em', opacity: 0.85 }}>ONLY</span>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute', bottom: '2.5rem', left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
        }}>
          <div style={{
            width: '1px', height: '40px',
            background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.5))',
            animation: 'fadeInUp 1s ease 1s both',
          }} />
        </div>
      </section>

      <section style={{
        background: 'var(--brand-pale)',
        borderBottom: '1px solid var(--border)',
        borderTop: '1px solid var(--border)',
      }}>
        <div className="container">
          <div className="trust-bar-grid">
            {TRUST_ITEMS.map(({ Icon, title, sub }, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '0.85rem',
                padding: '1.35rem 1.5rem',
                borderRight: i < 3 ? '1px solid var(--border)' : 'none',
              }}>
                <Icon size={20} color="var(--brand)" strokeWidth={1.5} style={{ flexShrink: 0 }} />
                <div>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--charcoal)' }}>{title}</p>
                  <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SHOP BY CATEGORY ── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }} className="reveal">
            <span className="eyebrow">Shop by Category</span>
            <h2 className="section-title" style={{ marginTop: '0.75rem' }}>
              Find Your Style
            </h2>
          </div>

          {/* Grid: 1 large + 2 medium + 2 wide bottom */}
          <div className="category-editorial-grid">
            {CATEGORY_GRID.map((cat, i) => (
              <Link
                to={`/shop?category=${cat.id}`}
                key={cat.id}
                className="cat-card"
                style={{
                  position: 'relative', overflow: 'hidden',
                  gridColumn: i === 0 ? 'span 1' : i === 3 ? 'span 1' : i === 4 ? 'span 2' : 'span 1',
                  gridRow: i === 0 ? 'span 2' : 'span 1',
                }}
              >
                <img
                  src={cat.image} alt={cat.label}
                  className="cat-img"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s var(--ease-luxury)' }}
                />
                <div style={{
                  position: 'absolute', inset: 0,
                  background: `linear-gradient(to top, ${cat.color} 0%, transparent 55%)`,
                  transition: 'opacity 0.4s',
                }} />
                <div style={{ position: 'absolute', bottom: '1.5rem', left: '1.5rem' }}>
                  <p style={{ fontFamily: 'var(--font-caps)', fontSize: '0.5rem', letterSpacing: '0.22em', color: 'rgba(255,255,255,0.75)', marginBottom: '0.3rem' }}>
                    {cat.sub}
                  </p>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: i === 0 ? '2rem' : '1.4rem', color: 'white', fontWeight: 500 }}>
                    {cat.label}
                  </h3>
                </div>
                {/* Arrow */}
                <div style={{
                  position: 'absolute', bottom: '1.5rem', right: '1.5rem',
                  width: '36px', height: '36px',
                  background: 'rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(4px)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 0, transition: 'opacity 0.3s',
                }} className="cat-arrow">
                  <ArrowRight size={14} color="white" />
                </div>
              </Link>
            ))}
          </div>
        </div>
        <style>{`
          .cat-card:hover .cat-img { transform: scale(1.06); }
          .cat-card:hover .cat-arrow { opacity: 1; }
        `}</style>
      </section>

      {/* ── 3D COLLECTION SHOWCASE ── */}
      <Showcase3D />

      {/* ── FEATURED PRODUCTS ── */}
      <section className="section" style={{ background: 'var(--ivory-warm)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }} className="reveal">
            <div>
              <span className="eyebrow">Handpicked for You</span>
              <h2 className="section-title" style={{ marginTop: '0.5rem' }}>
                Bestsellers
              </h2>
            </div>
            <Link to="/shop" className="btn btn-outline" style={{ marginBottom: '0.25rem' }}>
              View All <ArrowRight size={12} />
            </Link>
          </div>

          <div className="product-grid reveal reveal-delay-1">
            {featuredLoading
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : featured.map(p => (
                  <TiltCard3D key={p.id} intensity={8}>
                    <ProductCard product={p} />
                  </TiltCard3D>
                ))
            }
          </div>
        </div>
      </section>

      {/* ── PROMO BANNER ── */}
      <section style={{
        background: 'var(--brand)',
        padding: '5rem 0',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* decorative circles */}
        <div style={{ position: 'absolute', right: '-80px', top: '-80px', width: '320px', height: '320px', borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
        <div style={{ position: 'absolute', left: '10%', bottom: '-60px', width: '220px', height: '220px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div className="container" style={{ position: 'relative', textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-caps)', fontSize: '0.6rem', letterSpacing: '0.28em', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '1rem' }}>
            SPECIAL OFFER
          </span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: 'white', fontWeight: 500, marginBottom: '0.75rem' }}>
            First Order? Get <em>10% Off</em>
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.95rem', marginBottom: '2rem' }}>
            Use code <strong style={{ color: 'white', letterSpacing: '0.1em' }}>VF10</strong> at checkout
          </p>
          <Link to="/shop" className="btn btn-light">
            Shop Now <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* ── NEW ARRIVALS ── */}
      {newArrivals.length > 0 && (
        <section className="section">
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }} className="reveal">
              <div>
                <span className="eyebrow">Just Dropped</span>
                <h2 className="section-title" style={{ marginTop: '0.5rem' }}>New Arrivals</h2>
              </div>
              <Link to="/shop?sort=new" className="btn btn-outline" style={{ marginBottom: '0.25rem' }}>See All <ArrowRight size={12} /></Link>
            </div>

            <div className="product-grid reveal reveal-delay-1">
              {newArrivals.map(p => (
                <TiltCard3D key={p.id} intensity={8}>
                  <ProductCard product={p} />
                </TiltCard3D>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fabric wave divider */}
      <FabricWave color="rgba(201,79,107,0.1)" height="80px" />

      {/* ── INSTAGRAM FEED ── */}
      <section className="section" style={{ background: 'var(--ivory-warm)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }} className="reveal">
            <span className="eyebrow">Follow the Vibe</span>
            <h2 className="section-title" style={{ marginTop: '0.5rem' }}>
              @vibhinta.finery
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.75rem', fontSize: '0.88rem' }}>
              Tag us in your looks — get featured on our feed! 🌸
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: '0.5rem',
          }}>
            {REEL_VIDEOS.slice(0, 6).map((reel, i) => (
              <Link
                key={i}
                to={`/shop?category=${reel.category}`}
                style={{
                  position: 'relative', overflow: 'hidden',
                  aspectRatio: '9/16',
                  display: 'block',
                  background: 'var(--charcoal)',
                }}
                className="insta-tile"
              >
                <video 
                  src={reel.src} 
                  autoPlay loop muted playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.45s var(--ease-luxury)' }}
                  className="insta-img"
                />
                <div className="insta-overlay" style={{
                  position: 'absolute', inset: 0,
                  background: 'rgba(201,79,107,0.75)',
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center',
                  opacity: 0, transition: 'opacity 0.35s',
                  gap: '0.5rem',
                }}>
                  <Camera size={22} color="white" />
                  <span style={{ color: 'white', fontSize: '0.68rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.1em' }}>
                    {reel.label}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline-brand">
              <Camera size={14} /> Follow on Instagram
            </a>
          </div>
        </div>
        <style>{`
          .insta-tile:hover .insta-img { transform: scale(1.08); }
          .insta-tile:hover .insta-overlay { opacity: 1; }
        `}</style>
      </section>

      {/* ── CUSTOMER REVIEWS ── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }} className="reveal">
            <span className="eyebrow">Happy Customers</span>
            <h2 className="section-title" style={{ marginTop: '0.5rem' }}>
              Real Reviews ⭐
            </h2>
          </div>

          <div className="reviews-grid reveal reveal-delay-1">
            {REVIEWS.map((r, i) => (
              <div key={i} style={{
                padding: '1.75rem',
                background: 'white',
                border: '1px solid var(--border)',
                position: 'relative',
              }}>
                {/* Stars */}
                <div style={{ display: 'flex', gap: '0.2rem', marginBottom: '1rem' }}>
                  {Array.from({ length: r.rating }).map((_, j) => (
                    <Star key={j} size={13} fill="var(--brand)" stroke="var(--brand)" />
                  ))}
                </div>
                <p style={{
                  fontSize: '0.88rem', lineHeight: 1.75, color: 'var(--text-secondary)',
                  marginBottom: '1.25rem', fontStyle: 'italic',
                }}>
                  "{r.text}"
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--charcoal)' }}>{r.name}</p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{r.location}</p>
                  </div>
                  <span style={{ fontSize: '0.62rem', color: 'var(--brand)', fontFamily: 'var(--font-caps)', letterSpacing: '0.08em' }}>
                    {r.item}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INSTAGRAM REEL WALL ── */}
      <InstagramReelWall />

      {/* ── NEWSLETTER ── */}
      <section style={{ background: 'var(--charcoal)', padding: '5rem 0' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '580px', margin: '0 auto' }}>
          <span style={{ fontFamily: 'var(--font-caps)', fontSize: '0.58rem', letterSpacing: '0.28em', color: 'var(--brand-light)', display: 'block', marginBottom: '1rem' }}>
            JOIN THE FINERY CLUB
          </span>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', color: 'white', fontWeight: 400, marginBottom: '0.75rem' }}>
            Get Early Access to New Drops
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: '2rem' }}>
            Subscribe for exclusive discounts, new arrivals, and style inspo straight to your inbox.
          </p>
          {nlStatus === 'success' ? (
            <p style={{ color: 'var(--brand-light)', fontSize: '0.92rem', padding: '1rem', border: '1px solid rgba(201,79,107,0.3)', background: 'rgba(201,79,107,0.1)' }}>
              🎉 You're subscribed! Welcome to Vibhinta Finery.
            </p>
          ) : (
            <form onSubmit={handleNewsletterSubmit}
              style={{ display: 'flex', gap: 0, maxWidth: '440px', margin: '0 auto' }}>
              <input
                type="email" placeholder="Your email address" required
                value={nlEmail}
                onChange={e => setNlEmail(e.target.value)}
                disabled={nlStatus === 'loading'}
                style={{
                  flex: 1, padding: '0.9rem 1.25rem',
                  background: 'rgba(255,255,255,0.07)',
                  border: `1px solid ${nlStatus === 'error' ? 'var(--brand)' : 'rgba(255,255,255,0.12)'}`,
                  borderRight: 'none',
                  color: 'white', fontSize: '0.85rem', outline: 'none',
                }}
              />
              <button type="submit" className="btn btn-brand" disabled={nlStatus === 'loading'}
                style={{ borderRadius: '0', whiteSpace: 'nowrap', opacity: nlStatus === 'loading' ? 0.7 : 1 }}>
                {nlStatus === 'loading' ? 'Subscribing…' : 'Subscribe'}
              </button>
            </form>
          )}
          {nlStatus === 'error' && (
            <p style={{ color: 'var(--brand-light)', fontSize: '0.78rem', marginTop: '0.75rem' }}>
              Something went wrong. Please try again.
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default HomePage;

