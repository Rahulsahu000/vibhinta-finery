import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

const slides = [
  {
    headline: 'The Bridal',
    sub: 'Collection 2026',
    tagline: 'Handcrafted grandeur for the celebration of a lifetime',
    cta1: { text: 'Explore Bridal', href: '/shop?category=bridal' },
    cta2: { text: 'Book a Fitting', href: '/about' },
    bg: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1900&q=85',
    position: 'center 20%',
  },
  {
    headline: 'Lehenga',
    sub: 'Couture',
    tagline: 'Heritage silhouettes, reimagined for the modern Indian woman',
    cta1: { text: 'View Lehengas', href: '/shop?category=lehenga' },
    cta2: { text: 'Our Story', href: '/about' },
    bg: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=1900&q=85',
    position: 'center 30%',
  },
  {
    headline: 'Six Yards',
    sub: 'of Elegance',
    tagline: 'Kanjivaram, Chanderi, Banarasi — India\'s finest weaving traditions',
    cta1: { text: 'Shop Sarees', href: '/shop?category=saree' },
    cta2: { text: 'New In', href: '/shop?filter=new' },
    bg: 'https://images.unsplash.com/photo-1521334884684-d80222895322?w=1900&q=85',
    position: 'center 25%',
  },
];

const Hero = () => {
  const [active, setActive] = useState(0);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    const t = setInterval(() => {
      setTransitioning(true);
      setTimeout(() => {
        setActive(p => (p + 1) % slides.length);
        setTransitioning(false);
      }, 700);
    }, 6000);
    return () => clearInterval(t);
  }, []);

  const slide = slides[active];

  return (
    <section style={{
      position: 'relative',
      height: '100vh', minHeight: '640px',
      overflow: 'hidden',
      marginTop: '-108px', /* bleed under navbar */
    }}>
      {/* Backgrounds */}
      {slides.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', inset: 0,
          backgroundImage: `url(${s.bg})`,
          backgroundSize: 'cover',
          backgroundPosition: s.position,
          opacity: i === active ? 1 : 0,
          transition: 'opacity 1.2s ease, transform 7s ease',
          transform: i === active ? 'scale(1.04)' : 'scale(1)',
        }} />
      ))}

      {/* Gradient */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `linear-gradient(
          105deg,
          rgba(26,20,16,0.78) 0%,
          rgba(26,20,16,0.45) 50%,
          rgba(26,20,16,0.1) 100%
        )`,
      }} />

      {/* Content — left-aligned, editorial */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 2,
        display: 'flex', alignItems: 'center',
        padding: '0 3rem', maxWidth: '1440px', margin: '0 auto',
      }}>
        <div style={{ maxWidth: '620px' }}>
          {/* Eyebrow */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '1rem',
            marginBottom: '1.5rem',
            opacity: transitioning ? 0 : 1,
            transform: transitioning ? 'translateY(-10px)' : 'translateY(0)',
            transition: 'all 0.65s ease',
          }}>
            <div style={{ width: '28px', height: '1px', background: 'var(--gold)' }} />
            <span style={{
              fontFamily: 'var(--font-caps)', fontSize: '0.58rem',
              letterSpacing: '0.28em', color: 'var(--gold)',
            }}>
              VIBHINTA FINERY — LUXURY COUTURE
            </span>
          </div>

          {/* Headline */}
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(4rem, 9vw, 8rem)',
            fontWeight: 300,
            lineHeight: 0.95,
            color: 'white',
            letterSpacing: '-0.01em',
            opacity: transitioning ? 0 : 1,
            transform: transitioning ? 'translateY(24px)' : 'translateY(0)',
            transition: 'all 0.7s ease',
            marginBottom: '0.15em',
          }}>
            {slide.headline}
          </h1>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(4rem, 9vw, 8rem)',
            fontWeight: 300,
            lineHeight: 0.95,
            color: 'var(--gold-light)',
            fontStyle: 'italic',
            letterSpacing: '-0.01em',
            opacity: transitioning ? 0 : 1,
            transform: transitioning ? 'translateY(24px)' : 'translateY(0)',
            transition: 'all 0.75s ease 0.05s',
            marginBottom: '2rem',
          }}>
            {slide.sub}
          </h1>

          {/* Tagline */}
          <p style={{
            color: 'rgba(250,248,243,0.72)',
            fontSize: '1rem', lineHeight: 1.7,
            maxWidth: '420px', marginBottom: '2.5rem',
            fontFamily: 'var(--font-serif)',
            fontStyle: 'italic',
            opacity: transitioning ? 0 : 1,
            transform: transitioning ? 'translateY(16px)' : 'translateY(0)',
            transition: 'all 0.8s ease 0.12s',
          }}>
            {slide.tagline}
          </p>

          {/* CTAs */}
          <div style={{
            display: 'flex', gap: '1rem', flexWrap: 'wrap',
            opacity: transitioning ? 0 : 1,
            transform: transitioning ? 'translateY(12px)' : 'translateY(0)',
            transition: 'all 0.8s ease 0.18s',
          }}>
            <Link to={slide.cta1.href} className="btn btn-light">
              {slide.cta1.text}
            </Link>
            <Link to={slide.cta2.href} className="btn btn-ghost">
              {slide.cta2.text}
            </Link>
          </div>
        </div>
      </div>

      {/* Right: slide count + indicators */}
      <div style={{
        position: 'absolute', right: '3rem', bottom: '4rem',
        zIndex: 3, display: 'flex', flexDirection: 'column',
        alignItems: 'flex-end', gap: '1.5rem',
      }}>
        {/* Slide dots */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {slides.map((_, i) => (
            <button key={i} onClick={() => setActive(i)} style={{
              width: '2px',
              height: i === active ? '28px' : '12px',
              background: i === active ? 'var(--gold)' : 'rgba(255,255,255,0.35)',
              border: 'none', cursor: 'pointer',
              transition: 'all 0.45s ease',
            }} />
          ))}
        </div>
        {/* Counter */}
        <span style={{
          fontFamily: 'var(--font-caps)', fontSize: '0.58rem',
          letterSpacing: '0.2em', color: 'rgba(255,255,255,0.45)',
          writingMode: 'vertical-rl',
        }}>
          0{active + 1} / 0{slides.length}
        </span>
      </div>

      {/* Scroll cue */}
      <div style={{
        position: 'absolute', bottom: '2.5rem', left: '50%',
        transform: 'translateX(-50%)', zIndex: 3,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem',
      }}>
        <div style={{
          width: '1px', height: '36px',
          background: 'linear-gradient(to bottom, rgba(255,255,255,0.5), transparent)',
          animation: 'scrollLine 2.2s ease infinite',
        }} />
      </div>

      <style>{`
        @keyframes scrollLine {
          0%   { transform: scaleY(0); transform-origin: top; opacity: 0; }
          40%  { transform: scaleY(1); opacity: 1; }
          100% { transform: scaleY(1); transform-origin: bottom; opacity: 0; }
        }
      `}</style>
    </section>
  );
};

export default Hero;
