import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Heart, Truck, Shield, Tag, Star, Users } from 'lucide-react';
import { INSTAGRAM_URL, WHATSAPP_NUMBER } from '../data/products';
import useReveal from '../hooks/useReveal';

const VALUES = [
  { icon: '🌸', title: 'Trendy & Affordable', desc: 'Fashion-forward styles that won\'t break the bank. Kurtis from ₹350, co-ords under ₹999.' },
  { icon: '📦', title: 'All-India Delivery', desc: 'We deliver across India — fast, tracked, and secure. Your style, at your doorstep.' },
  { icon: '✨', title: 'Quality Promise', desc: 'Every piece is handpicked for fabric quality, comfort, and on-trend design.' },
  { icon: '📱', title: 'Instagram First', desc: 'We started on Instagram and our community keeps us growing. Follow @vibhinta.finery for drops.' },
];

const MILESTONES = [
  { year: '2023', title: 'The Beginning', text: 'Vibhinta Finery started as a small Instagram page sharing budget-friendly fashion finds for college girls.' },
  { year: '2024', title: 'Growing Community', text: 'Our followers grew rapidly as word spread about our quality and pricing. We expanded from kurtis to co-ords and dresses.' },
  { year: '2025', title: 'Full Catalog Launch', text: 'Launched our complete catalog with Activewear, Fusion Desi, and expanded size ranges from S to 3XL.' },
  { year: '2026', title: 'Website Launch', text: 'Vibhinta Finery goes beyond Instagram — now you can browse, order, and checkout right here!' },
];

const STATS = [
  { number: '5K+', label: 'Happy Customers' },
  { number: '50+', label: 'Styles Available' },
  { number: '₹270', label: 'Starting Price' },
  { number: '3XL', label: 'Max Size Available' },
];

const AboutPage = () => {
  useReveal();
  const [activeTimeline, setActiveTimeline] = useState(3);

  return (
    <main className="page-enter" style={{ paddingTop: '108px' }}>
      {/* ── HERO ── */}
      <section style={{
        position: 'relative', minHeight: '55vh',
        background: 'var(--charcoal)',
        display: 'flex', alignItems: 'center',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&q=80)',
          backgroundSize: 'cover', backgroundPosition: 'center',
          opacity: 0.3,
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to right, rgba(28,24,20,0.92) 0%, rgba(28,24,20,0.5) 100%)',
        }} />
        <div className="container" style={{ position: 'relative', zIndex: 1, padding: '5rem 2rem' }}>
          <span style={{
            fontFamily: 'var(--font-caps)', fontSize: '0.6rem',
            letterSpacing: '0.3em', color: 'var(--brand-light)',
            display: 'block', marginBottom: '1.5rem',
          }}>
            OUR STORY
          </span>
          <div style={{ width: '36px', height: '1px', background: 'var(--brand)', margin: '0 0 1.5rem' }} />
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.5rem, 5vw, 4.5rem)',
            color: 'white', fontWeight: 400,
            lineHeight: 1.1, maxWidth: '650px',
          }}>
            Fashion That Fits<br />
            <span style={{ color: 'var(--brand-light)', fontStyle: 'italic' }}>Every Budget</span>
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.6)', marginTop: '1.5rem',
            fontSize: '0.95rem', lineHeight: 1.8, maxWidth: '500px',
          }}>
            Vibhinta Finery is an Instagram-born women's fashion brand bringing you the trendiest styles at prices you'll love.
          </p>
        </div>
      </section>

      {/* ── STATS BAR ── */}
      <section style={{ background: 'var(--brand)', padding: '3rem 0' }}>
        <div className="container">
          <div className="stats-grid">
            {STATS.map(s => (
              <div key={s.label}>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', color: 'white', fontWeight: 500, lineHeight: 1 }}>
                  {s.number}
                </p>
                <p style={{ fontFamily: 'var(--font-caps)', fontSize: '0.55rem', letterSpacing: '0.18em', color: 'rgba(255,255,255,0.7)', marginTop: '0.5rem' }}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── WHO WE ARE ── */}
      <section className="section">
        <div className="container">
          <div className="about-who-grid">
            <div className="reveal">
              <span className="eyebrow">About Vibhinta Finery</span>
              <h2 className="section-title" style={{ marginTop: '0.75rem', marginBottom: '1.5rem' }}>
                Trendy Fashion,<br />Honest Prices
              </h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.9, marginBottom: '1.25rem', fontSize: '0.92rem' }}>
                We believe every woman deserves to look and feel amazing — without spending a fortune. Vibhinta Finery curates the latest trends in women's fashion and brings them to you at prices that make sense.
              </p>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.9, marginBottom: '2rem', fontSize: '0.92rem' }}>
                From lightweight cotton kurtis to stylish co-ord sets, fusion desi pieces, and everyday activewear — our catalog is designed for the modern Indian woman who wants it all: style, comfort, and affordability.
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link to="/shop" className="btn btn-brand">
                  Shop Now <ArrowRight size={14} />
                </Link>
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline-brand">
                  <Camera size={14} /> Follow Us
                </a>
              </div>
            </div>
            <div className="reveal reveal-delay-2" style={{ position: 'relative' }}>
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=85"
                alt="Vibhinta Finery Fashion"
                style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute', bottom: '-1.5rem', left: '-1.5rem',
                background: 'var(--brand)', padding: '1.75rem 2rem',
                color: 'white', maxWidth: '260px',
              }}>
                <p style={{ fontFamily: 'var(--font-caps)', fontSize: '0.55rem', letterSpacing: '0.2em', marginBottom: '0.5rem', opacity: 0.8 }}>
                  INSTAGRAM BOUTIQUE
                </p>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontStyle: 'italic', fontWeight: 300, lineHeight: 1.4 }}>
                  "Fashion from ₹270 — style shouldn't be expensive."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── VALUES ── */}
      <section className="section" style={{ background: 'var(--ivory-warm)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }} className="reveal">
            <span className="eyebrow">Why Choose Us</span>
            <h2 className="section-title" style={{ marginTop: '0.75rem' }}>What Makes Us Different</h2>
          </div>
          <div className="values-grid reveal reveal-delay-1">
            {VALUES.map((v, i) => (
              <div key={i} style={{
                background: 'white', padding: '2.5rem 2rem',
                border: '1px solid var(--border)',
                textAlign: 'center',
                transition: 'transform 0.3s, box-shadow 0.3s',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '1.25rem' }}>{v.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--charcoal)', marginBottom: '0.75rem', fontWeight: 500 }}>
                  {v.title}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OUR JOURNEY TIMELINE ── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }} className="reveal">
            <span className="eyebrow">Our Journey</span>
            <h2 className="section-title" style={{ marginTop: '0.75rem' }}>How We Got Here</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '3rem', maxWidth: '800px', margin: '0 auto' }} className="reveal reveal-delay-1">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {MILESTONES.map((m, i) => (
                <button key={i} onClick={() => setActiveTimeline(i)}
                  style={{
                    padding: '1.25rem 1.5rem', textAlign: 'left',
                    background: activeTimeline === i ? 'var(--brand)' : 'transparent',
                    borderLeft: `2px solid ${activeTimeline === i ? 'var(--brand)' : 'var(--border)'}`,
                    transition: 'all 0.3s', cursor: 'pointer',
                  }}
                >
                  <span style={{
                    fontFamily: 'var(--font-caps)', fontSize: '0.65rem',
                    letterSpacing: '0.15em',
                    color: activeTimeline === i ? 'white' : 'var(--text-muted)',
                  }}>
                    {m.year}
                  </span>
                  <p style={{
                    fontSize: '0.82rem', fontWeight: 500, marginTop: '0.25rem',
                    color: activeTimeline === i ? 'rgba(255,255,255,0.9)' : 'var(--charcoal)',
                  }}>
                    {m.title}
                  </p>
                </button>
              ))}
            </div>
            <div style={{ padding: '2rem', background: 'var(--ivory-warm)', border: '1px solid var(--border)' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '3rem', color: 'var(--brand-light)', fontStyle: 'italic', lineHeight: 1 }}>
                {MILESTONES[activeTimeline].year}
              </span>
              <h3 style={{
                fontFamily: 'var(--font-display)', fontSize: '1.6rem',
                color: 'var(--brand)', fontStyle: 'italic', fontWeight: 300,
                margin: '1rem 0 1.25rem',
              }}>
                {MILESTONES[activeTimeline].title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.9, fontSize: '0.9rem' }}>
                {MILESTONES[activeTimeline].text}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── STORE POLICY ── */}
      <section style={{ background: 'var(--charcoal)', padding: '5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span style={{ fontFamily: 'var(--font-caps)', fontSize: '0.6rem', letterSpacing: '0.28em', color: 'var(--brand-light)' }}>
              IMPORTANT
            </span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', color: 'white', fontWeight: 400, marginTop: '0.75rem' }}>
              Store Policy
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem', maxWidth: '900px', margin: '0 auto' }}>
            {[
              { icon: '💳', title: 'No COD', text: 'All orders are prepaid. We accept cards, UPI, and net banking.' },
              { icon: '📦', title: 'No Returns', text: 'Please check sizes and details before ordering. We do not accept returns.' },
              { icon: '⏳', title: 'No Cancellations', text: 'Once an order is placed and confirmed, it cannot be cancelled.' },
            ].map(p => (
              <div key={p.title} style={{
                padding: '2.5rem 2rem', textAlign: 'center',
                border: '1px solid rgba(201,79,107,0.2)',
                background: 'rgba(255,255,255,0.03)',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{p.icon}</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--brand-light)', marginBottom: '0.75rem' }}>
                  {p.title}
                </h3>
                <p style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.7 }}>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section" style={{ textAlign: 'center' }}>
        <div className="container reveal">
          <span className="eyebrow">Ready to Shop?</span>
          <h2 className="section-title" style={{ marginTop: '0.75rem', marginBottom: '1.5rem' }}>
            Browse Our Collection
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 2.5rem', lineHeight: 1.8, fontSize: '0.9rem' }}>
            Kurtis from ₹350, co-ord sets, dresses, activewear, and fusion desi pieces — all delivered across India.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/shop" className="btn btn-brand">
              Shop All <ArrowRight size={14} />
            </Link>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <Camera size={14} /> @vibhinta.finery
            </a>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
