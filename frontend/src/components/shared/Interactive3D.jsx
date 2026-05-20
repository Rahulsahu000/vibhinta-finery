import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * 3D Tilt Card — responds to mouse movement with perspective tilt,
 * shimmer highlight, and depth layering. Pure CSS 3D, no external lib.
 */
export const TiltCard3D = ({ children, intensity = 12, style = {}, className = '' }) => {
  const cardRef = useRef(null);
  const frameRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);

    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      card.style.transform = `
        perspective(900px)
        rotateY(${dx * intensity}deg)
        rotateX(${-dy * intensity}deg)
        scale3d(1.02, 1.02, 1.02)
      `;
      const shimmer = card.querySelector('.tilt-shimmer');
      if (shimmer) {
        shimmer.style.background = `radial-gradient(
          circle at ${50 + dx * 35}% ${50 + dy * 35}%,
          rgba(255,255,255,0.15) 0%,
          transparent 65%
        )`;
        shimmer.style.opacity = '1';
      }
    });
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg) scale3d(1,1,1)';
    const shimmer = card.querySelector('.tilt-shimmer');
    if (shimmer) shimmer.style.opacity = '0';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        transition: 'transform 0.08s linear',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        position: 'relative',
        ...style,
      }}
    >
      <div className="tilt-shimmer" style={{
        position: 'absolute', inset: 0, zIndex: 10,
        opacity: 0, transition: 'opacity 0.3s', pointerEvents: 'none',
        borderRadius: 'inherit',
      }} />
      {children}
    </div>
  );
};

/**
 * 3D Rotating Collection Showcase — CSS 3D carousel with auto-rotation
 * Updated for Vibhinta Finery's actual product categories
 */
const collections = [
  {
    id: 'kurti',
    label: 'Short Kurtis',
    sub: 'Starting ₹350',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
    color: '#8B2252',
  },
  {
    id: 'coord',
    label: 'Co-ord Sets',
    sub: 'S to 3XL Available',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80',
    color: '#2E4A1A',
  },
  {
    id: 'dress',
    label: 'Dresses & Tops',
    sub: 'Trendy Western Wear',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80',
    color: '#1A2E4A',
  },
  {
    id: 'fusion',
    label: 'Fusion Desi',
    sub: 'Ready-to-Wear',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80',
    color: '#3A1A4A',
  },
];

export const Showcase3D = () => {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    const t = setInterval(() => next(), 3800);
    return () => clearInterval(t);
  }, [active]);

  const next = () => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setActive(a => (a + 1) % collections.length);
      setAnimating(false);
    }, 500);
  };

  const prev = () => {
    if (animating) return;
    setAnimating(true);
    setTimeout(() => {
      setActive(a => (a - 1 + collections.length) % collections.length);
      setAnimating(false);
    }, 500);
  };

  const col = collections[active];

  return (
    <section style={{
      background: 'var(--charcoal)',
      padding: '7rem 0',
      overflow: 'hidden',
    }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <span style={{
            fontFamily: 'var(--font-caps)', fontSize: '0.6rem',
            letterSpacing: '0.3em', color: 'var(--brand-light)',
          }}>
            EXPLORE COLLECTIONS
          </span>
          <div style={{ width: '36px', height: '1px', background: 'var(--brand)', margin: '1.25rem auto' }} />
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3.5rem)',
            color: 'white', fontWeight: 300, fontStyle: 'italic',
          }}>
            Shop by Style
          </h2>
        </div>

        <div className="showcase3d-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <style>{`
            @media (max-width: 900px) {
              .showcase3d-grid { grid-template-columns: 1fr !important; gap: 2.5rem !important; }
              .showcase3d-grid > div:first-child { height: 320px !important; }
            }
          `}</style>
          {/* 3D Card Stack */}
          <div style={{ position: 'relative', height: '520px', perspective: '1200px' }}>
            {collections.map((c, i) => {
              const offset = (i - active + collections.length) % collections.length;
              const isActive = offset === 0;
              const isPrev = offset === collections.length - 1;
              const isNext = offset === 1;

              let transform, opacity, zIndex;
              if (isActive) {
                transform = 'translateX(0) translateZ(0) rotateY(0deg) scale(1)';
                opacity = 1; zIndex = 4;
              } else if (isNext) {
                transform = 'translateX(60px) translateZ(-100px) rotateY(-18deg) scale(0.88)';
                opacity = 0.65; zIndex = 3;
              } else if (isPrev) {
                transform = 'translateX(-60px) translateZ(-120px) rotateY(18deg) scale(0.85)';
                opacity = 0.4; zIndex = 2;
              } else {
                transform = 'translateX(0) translateZ(-200px) scale(0.75)';
                opacity = 0; zIndex = 1;
              }

              return (
                <div key={c.id} onClick={isNext ? next : isPrev ? prev : undefined}
                  style={{
                    position: 'absolute', inset: 0,
                    transformStyle: 'preserve-3d',
                    transform, opacity, zIndex,
                    transition: animating ? 'all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)' : 'none',
                    cursor: (isNext || isPrev) ? 'pointer' : 'default',
                  }}
                >
                  <div style={{
                    width: '100%', height: '100%',
                    overflow: 'hidden', position: 'relative',
                  }}>
                    <img src={c.image} alt={c.label}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: `linear-gradient(to top, ${c.color}dd 0%, transparent 55%)`,
                    }} />
                    <div style={{
                      position: 'absolute', bottom: '2.5rem', left: '2.5rem',
                    }}>
                      <p style={{ fontFamily: 'var(--font-caps)', fontSize: '0.55rem', letterSpacing: '0.22em', color: 'var(--brand-light)', marginBottom: '0.4rem' }}>
                        {c.sub}
                      </p>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'white', fontWeight: 300 }}>
                        {c.label}
                      </h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Content panel */}
          <div style={{ color: 'white' }}>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '3rem' }}>
              {collections.map((c, i) => (
                <button key={i} onClick={() => { setActive(i); }}
                  style={{
                    width: i === active ? '32px' : '8px',
                    height: '2px',
                    background: i === active ? 'var(--brand)' : 'rgba(255,255,255,0.2)',
                    border: 'none', cursor: 'pointer',
                    transition: 'all 0.45s ease',
                  }}
                />
              ))}
            </div>

            <p style={{
              fontFamily: 'var(--font-caps)', fontSize: '0.6rem',
              letterSpacing: '0.25em', color: 'var(--brand-light)',
              marginBottom: '1rem',
              opacity: animating ? 0 : 1,
              transform: animating ? 'translateY(10px)' : 'translateY(0)',
              transition: 'all 0.45s ease',
            }}>
              {col.sub}
            </p>

            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.5rem, 4.5vw, 4rem)',
              fontWeight: 300, fontStyle: 'italic',
              lineHeight: 1.05, marginBottom: '1.5rem',
              opacity: animating ? 0 : 1,
              transform: animating ? 'translateY(16px)' : 'translateY(0)',
              transition: 'all 0.5s ease 0.05s',
            }}>
              {col.label}
            </h3>

            <p style={{
              color: 'rgba(250,248,243,0.5)', fontSize: '0.88rem',
              lineHeight: 1.9, marginBottom: '2.5rem', maxWidth: '360px',
              opacity: animating ? 0 : 1,
              transform: animating ? 'translateY(12px)' : 'translateY(0)',
              transition: 'all 0.55s ease 0.1s',
            }}>
              Explore our {col.label.toLowerCase()} collection — trendy, affordable pieces designed for the modern Indian woman.
            </p>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '3rem' }}>
              <Link to={`/shop?category=${col.id}`} className="btn btn-brand">
                Shop {col.label} <ArrowRight size={14} />
              </Link>
              <button onClick={prev} style={{
                width: '48px', height: '48px',
                border: '1px solid rgba(201,79,107,0.3)',
                background: 'none', color: 'white', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem', transition: 'border-color 0.25s',
              }} className="nav3d-btn">←</button>
              <button onClick={next} style={{
                width: '48px', height: '48px',
                border: '1px solid rgba(201,79,107,0.3)',
                background: 'none', color: 'white', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem', transition: 'border-color 0.25s',
              }} className="nav3d-btn">→</button>
            </div>
          </div>
        </div>
      </div>
      <style>{`.nav3d-btn:hover { border-color: var(--brand) !important; color: var(--brand-light) !important; }`}</style>
    </section>
  );
};

/**
 * 3D Floating Fabric Threads — CSS animation background element
 */
export const FabricWave = ({ color = 'rgba(201,79,107,0.12)', height = '120px' }) => (
  <div style={{ position: 'relative', height, overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
    >
      {[0, 20, 40, 60, 80].map((offset, i) => (
        <path
          key={i}
          d={`M 0 ${60 + offset} Q 360 ${20 + offset} 720 ${60 + offset} Q 1080 ${100 + offset} 1440 ${60 + offset}`}
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          style={{ animation: `waveFlow ${3 + i * 0.5}s ease-in-out infinite alternate` }}
        />
      ))}
    </svg>
    <style>{`
      @keyframes waveFlow {
        from { transform: translateX(-20px); }
        to   { transform: translateX(20px); }
      }
    `}</style>
  </div>
);
