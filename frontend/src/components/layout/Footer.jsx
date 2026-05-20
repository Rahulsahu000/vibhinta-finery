import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ArrowRight, Phone, Mail } from 'lucide-react';
import VibhintaLogo from '../shared/VibhintaLogo';
import { INSTAGRAM_URL, INSTAGRAM_URL2 } from '../../data/products';
import { subscribeNewsletter } from '../../lib/supabase';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subError, setSubError] = useState(false);
  const [subLoading, setSubLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    setSubLoading(true);
    setSubError(false);
    const { error } = await subscribeNewsletter(email);
    setSubLoading(false);
    if (error && error.code !== '23505') { // 23505 = unique violation (already subscribed)
      setSubError(true);
      setTimeout(() => setSubError(false), 4000);
    } else {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const year = new Date().getFullYear();

  return (
    <footer style={{
      background: 'var(--charcoal)',
      color: 'rgba(253,250,247,0.6)',
      paddingTop: '5rem',
    }}>
      {/* ── Policy strip ── */}
      <div style={{
        background: 'var(--brand)',
        padding: '0.75rem 0',
        textAlign: 'center',
        marginBottom: '4rem',
      }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
            {[
              '🚫 No Cash on Delivery (COD)',
              '🔒 No Returns or Exchanges',
              '❌ No Cancellations After Order',
              '🚚 All-India Delivery Available',
            ].map(p => (
              <span key={p} style={{
                fontFamily: 'var(--font-caps)', fontSize: '0.55rem',
                letterSpacing: '0.15em', color: 'rgba(255,255,255,0.9)',
              }}>
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="container">
        <div className="footer-grid" style={{
          paddingBottom: '3.5rem',
          borderBottom: '1px solid rgba(253,250,247,0.08)',
        }}>
          {/* Brand Column */}
          <div>
            <Link to="/" style={{ display: 'block', marginBottom: '1.5rem' }}>
              <VibhintaLogo variant="light" width={175} />
            </Link>
            <p style={{ fontSize: '0.82rem', lineHeight: 1.8, maxWidth: '260px', marginBottom: '1.75rem' }}>
              Trendy, affordable women's fashion — delivered across India. Kurtis, Co-ords, Dresses and Fusion Desi styles for every occasion.
            </p>

            {/* Instagram links */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(253,250,247,0.7)', fontSize: '0.8rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--brand-light)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(253,250,247,0.7)'}
              >
                <Camera size={14} /> @vibhinta.finery
              </a>
              <a href={INSTAGRAM_URL2} target="_blank" rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(253,250,247,0.7)', fontSize: '0.8rem', transition: 'color 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--brand-light)'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(253,250,247,0.7)'}
              >
                <Camera size={14} /> @vibhinta.07
              </a>
            </div>

            {/* Contact */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <a href="tel:+919421703107"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(253,250,247,0.6)', fontSize: '0.8rem' }}>
                <Phone size={13} /> +91 94217 03107
              </a>
              <a href="mailto:contact@vibhintafinery.in"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(253,250,247,0.6)', fontSize: '0.8rem' }}>
                <Mail size={13} /> contact@vibhintafinery.in
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 style={{
              fontFamily: 'var(--font-caps)', fontSize: '0.58rem',
              letterSpacing: '0.22em', color: 'rgba(253,250,247,0.9)',
              marginBottom: '1.5rem', textTransform: 'uppercase',
            }}>
              Shop
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {[
                { label: 'Short Kurtis', href: '/shop?category=kurti' },
                { label: 'Co-ord Sets', href: '/shop?category=coord' },
                { label: 'Dresses & Tops', href: '/shop?category=dress' },
                { label: 'Activewear', href: '/shop?category=activewear' },
                { label: 'Fusion Desi', href: '/shop?category=fusion' },
                { label: 'New Arrivals', href: '/shop?sort=new' },
              ].map(l => (
                <li key={l.label}>
                  <Link to={l.href}
                    style={{ fontSize: '0.82rem', color: 'rgba(253,250,247,0.55)', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--brand-light)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(253,250,247,0.55)'}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 style={{
              fontFamily: 'var(--font-caps)', fontSize: '0.58rem',
              letterSpacing: '0.22em', color: 'rgba(253,250,247,0.9)',
              marginBottom: '1.5rem', textTransform: 'uppercase',
            }}>
              Info
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Size Guide', href: '/about#sizing' },
                { label: 'Shipping Policy', href: '/about#shipping' },
                { label: 'Store Policy', href: '/about#policy' },
                { label: 'Contact Us', href: '/about#contact' },
              ].map(l => (
                <li key={l.label}>
                  <Link to={l.href}
                    style={{ fontSize: '0.82rem', color: 'rgba(253,250,247,0.55)', transition: 'color 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--brand-light)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(253,250,247,0.55)'}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 style={{
              fontFamily: 'var(--font-caps)', fontSize: '0.58rem',
              letterSpacing: '0.22em', color: 'rgba(253,250,247,0.9)',
              marginBottom: '1.5rem', textTransform: 'uppercase',
            }}>
              Stay in the Loop
            </h4>
            <p style={{ fontSize: '0.8rem', lineHeight: 1.7, marginBottom: '1.25rem' }}>
              New arrivals, exclusive deals, and style tips — straight to your inbox.
            </p>
            {subscribed ? (
              <p style={{ color: 'var(--brand-light)', fontSize: '0.82rem' }}>
                🎉 You're subscribed! Welcome to the fam.
              </p>
            ) : (
              <form onSubmit={handleSubscribe} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <input
                  type="email" required placeholder="Your email"
                  value={email} onChange={e => setEmail(e.target.value)}
                  style={{
                    padding: '0.75rem 1rem',
                    background: 'rgba(253,250,247,0.06)',
                    border: `1px solid ${subError ? 'var(--brand)' : 'rgba(253,250,247,0.12)'}`,
                    color: 'white', fontSize: '0.82rem',
                  }}
                />
                {subError && (
                  <p style={{ fontSize: '0.7rem', color: 'var(--brand-light)' }}>
                    Something went wrong. Please try again.
                  </p>
                )}
                <button type="submit" disabled={subLoading} className="btn btn-brand"
                  style={{ justifyContent: 'center', width: '100%', opacity: subLoading ? 0.7 : 1 }}>
                  {subLoading ? 'Subscribing…' : <> Subscribe <ArrowRight size={12} /> </>}
                </button>
              </form>
            )}

            {/* Policy reminder */}
            <div style={{
              marginTop: '1.75rem', padding: '1rem',
              background: 'rgba(201,79,107,0.12)',
              border: '1px solid rgba(201,79,107,0.2)',
              borderLeft: '3px solid var(--brand)',
            }}>
              <p style={{ fontSize: '0.7rem', lineHeight: 1.65 }}>
                <strong style={{ color: 'rgba(253,250,247,0.85)' }}>Store Policy</strong><br />
                No COD · No Returns<br />
                No Cancellations after order placement.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1.5rem 0',
          flexWrap: 'wrap', gap: '1rem',
        }}>
          <p style={{ fontSize: '0.72rem', color: 'rgba(253,250,247,0.35)' }}>
            © {year} Vibhinta Finery. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            {['Privacy Policy', 'Terms of Service'].map(t => (
              <span key={t} style={{ fontSize: '0.72rem', color: 'rgba(253,250,247,0.3)', cursor: 'pointer' }}>{t}</span>
            ))}
          </div>
          <p style={{ fontSize: '0.7rem', color: 'rgba(253,250,247,0.25)' }}>
            Made with 🩷 in India
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
