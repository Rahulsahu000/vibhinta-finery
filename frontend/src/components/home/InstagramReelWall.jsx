/**
 * InstagramReelWall
 * 
 * Dual-layer Instagram section:
 * 1. Local .mp4 reels — silent autoplay horizontal scroll carousel
 * 2. Live Instagram oEmbed cards for real @vibhinta.finery posts
 * 
 * Instagram oEmbed is a PUBLIC API — no key needed for public accounts.
 * Endpoint: https://api.instagram.com/oembed?url=<post_url>&omitscript=1
 */

import React, { useRef, useState, useEffect } from 'react';
import { ExternalLink, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { REEL_VIDEOS, INSTAGRAM_URL, products } from '../../data/products';
import { useProducts } from '../../hooks/useProducts';

// Inline Instagram SVG icon (not available in this lucide-react version)
const InstagramIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

/* Fallback static posts if instaRef not populated */
const FALLBACK_POSTS = [
  `${INSTAGRAM_URL}`,
];


/* Single reel card */
function ReelCard({ reel, index }) {
  const videoRef = useRef(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      if (hovered) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  }, [hovered]);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'relative',
        width: '200px',
        aspectRatio: '9/16',
        flexShrink: 0,
        borderRadius: '10px',
        overflow: 'hidden',
        cursor: 'pointer',
        boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
        transition: 'transform 0.3s cubic-bezier(0.25,0.46,0.45,0.94)',
        transform: hovered ? 'scale(1.04) translateY(-4px)' : 'scale(1)',
      }}
      onClick={() => window.open(INSTAGRAM_URL, '_blank')}
    >
      <video
        ref={videoRef}
        src={reel.src}
        loop muted playsInline
        autoPlay={index < 2}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      {/* Gradient overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)',
      }} />
      {/* Play icon when not hovered */}
      {!hovered && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '36px', height: '36px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Play size={16} color="white" fill="white" />
        </div>
      )}
      {/* Label */}
      <div style={{ position: 'absolute', bottom: '0.75rem', left: '0.75rem', right: '0.75rem' }}>
        <p style={{ fontFamily: 'var(--font-caps)', fontSize: '0.55rem', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.7)', marginBottom: '0.2rem' }}>
          @vibhinta.finery
        </p>
        <p style={{ color: 'white', fontSize: '0.75rem', fontWeight: 600, lineHeight: 1.2 }}>
          {reel.label}
        </p>
      </div>
    </div>
  );
}

/* oEmbed post card replaced with custom shop card */
function InstaEmbedCard({ url, allProducts }) {
  const product = allProducts.find(p => p.instaRef === url || p.instaRefUrl === url);
  const imageUrl = product ? product.image : 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80';
  const productName = product ? product.name : "@vibhinta.finery Collection";
  const productPrice = product ? `₹${product.price}` : "DM to Order";

  return (
    <div 
      style={{
        flexShrink: 0, width: '280px',
        background: 'white', border: '1px solid #e5e7eb',
        borderRadius: '12px', overflow: 'hidden',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-6px)';
        e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
      }}
      onClick={() => window.open(url, '_blank')}
    >
      <div style={{ position: 'relative', width: '100%', aspectRatio: '1/1', background: '#f3f4f6', overflow: 'hidden' }}>
        {imageUrl ? (
          <img 
            src={imageUrl} 
            alt={productName} 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            loading="lazy"
          />
        ) : (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #fdf2f8, #fce7f3)' }}>
            <InstagramIcon size={32} color="#e1306c" />
          </div>
        )}
        
        <div style={{
          position: 'absolute', top: '10px', right: '10px',
          width: '32px', height: '32px', borderRadius: '50%',
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white',
        }}>
          <InstagramIcon size={14} color="white" />
        </div>
      </div>
      
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 600, color: '#1f2937', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>
          {productName}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--brand)', fontWeight: 700 }}>
            {productPrice}
          </span>
          <span style={{ fontSize: '0.7rem', color: '#e1306c', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 500 }}>
            Shop Reel <ExternalLink size={10} />
          </span>
        </div>
      </div>
    </div>
  );
}

export default function InstagramReelWall() {
  const { products: dbProducts } = useProducts();
  const allProducts = dbProducts && dbProducts.length > 0 ? dbProducts : products;

  const dynamicInstaPosts = [
    ...new Set(
      allProducts
        .filter(p => (p.instaRef || p.instaRefUrl) && (p.instaRef || p.instaRefUrl).includes('instagram.com'))
        .map(p => p.instaRef || p.instaRefUrl)
    )
  ].slice(0, 6);

  const postsToEmbed = dynamicInstaPosts.length > 0 ? dynamicInstaPosts : FALLBACK_POSTS;

  const reelTrackRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);

  const scroll = (dir) => {
    const track = reelTrackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * 640, behavior: 'smooth' });
    setTimeout(() => {
      setCanLeft(track.scrollLeft > 0);
      setCanRight(track.scrollLeft < track.scrollWidth - track.clientWidth - 10);
    }, 400);
  };

  // Load Instagram embed script once
  useEffect(() => {
    if (postsToEmbed.length === 0) return;
    if (document.getElementById('insta-embed-script')) return;
    const script = document.createElement('script');
    script.id = 'insta-embed-script';
    script.src = 'https://www.instagram.com/embed.js';
    script.async = true;
    script.onload = () => {
      if (window.instgrm) window.instgrm.Embeds.process();
    };
    document.body.appendChild(script);
  }, [postsToEmbed]);

  return (
    <section style={{ background: 'var(--charcoal)', overflow: 'hidden', padding: '5rem 0' }}>
      {/* ── Header ── */}
      <div className="container" style={{ marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="eyebrow" style={{ color: 'var(--brand-light)', marginBottom: '0.75rem' }}>
              @vibhinta.finery
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 4vw, 3rem)', color: 'white', fontWeight: 300, fontStyle: 'italic' }}>
              Shop the Reels
            </h2>
          </div>
          <a
          href="https://www.instagram.com/vibhinta.finery/"
          target="_blank" rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.65rem 1.25rem',
            border: '1px solid rgba(255,255,255,0.25)',
            color: 'white', textDecoration: 'none',
            fontSize: '0.7rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.15em',
            transition: 'all 0.25s', borderRadius: '2px',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <InstagramIcon size={14} color="white" />
          Follow Us
        </a>
        </div>
      </div>

      {/* ── Reel Carousel ── */}
      <div style={{ position: 'relative', marginBottom: '3.5rem' }}>
        {/* Nav arrows */}
        {canLeft && (
          <button onClick={() => scroll(-1)} style={{
            position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)',
            zIndex: 10, width: '44px', height: '44px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.2)', color: 'white', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ChevronLeft size={20} />
          </button>
        )}
        {canRight && (
          <button onClick={() => scroll(1)} style={{
            position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)',
            zIndex: 10, width: '44px', height: '44px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.2)', color: 'white', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ChevronRight size={20} />
          </button>
        )}

        <div
          ref={reelTrackRef}
          onScroll={(e) => {
            setCanLeft(e.currentTarget.scrollLeft > 0);
            setCanRight(e.currentTarget.scrollLeft < e.currentTarget.scrollWidth - e.currentTarget.clientWidth - 10);
          }}
          style={{
            display: 'flex', gap: '1rem',
            overflowX: 'auto', padding: '0 2rem 1rem',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitScrollSnapType: 'x mandatory',
            scrollSnapType: 'x mandatory',
          }}
        >
          <style>{`.insta-reel-track::-webkit-scrollbar { display: none; }`}</style>
          {REEL_VIDEOS.map((reel, i) => (
            <div key={reel.src} style={{ scrollSnapAlign: 'start' }}>
              <ReelCard reel={reel} index={i} />
            </div>
          ))}
        </div>
      </div>

      {/* ── Instagram Live Posts Section ── */}
      {postsToEmbed.length > 0 && (
        <div className="container">
          <p style={{ fontFamily: 'var(--font-caps)', fontSize: '0.58rem', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.35)', marginBottom: '1.5rem' }}>
            LIVE FROM OUR INSTAGRAM
          </p>
          <div style={{
            display: 'flex', gap: '1.25rem',
            overflowX: 'auto', paddingBottom: '1rem',
            scrollbarWidth: 'none',
          }}>
            {postsToEmbed.map(url => (
              <InstaEmbedCard key={url} url={url} allProducts={allProducts} />
            ))}
          </div>
        </div>
      )}

      {/* ── Bottom CTA ── */}
      <div className="container" style={{ textAlign: 'center', marginTop: '3rem' }}>
        <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
          New drops every week. DM us to reserve before they sell out 🌸
        </p>
        <a
          href="https://www.instagram.com/vibhinta.finery/"
          target="_blank" rel="noopener noreferrer"
          className="btn btn-brand"
        >
          <InstagramIcon size={15} color="white" />
          Follow @vibhinta.finery
        </a>
      </div>
    </section>
  );
}
