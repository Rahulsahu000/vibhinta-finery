import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle, Copy, Check, ArrowRight, MessageCircle, ShoppingBag, Package, Truck, Home } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../data/products';

const STEPS = [
  { icon: CheckCircle, label: 'Order Placed',   done: true },
  { icon: Package,     label: 'Processing',      done: true },
  { icon: Truck,       label: 'Dispatched',      done: false },
  { icon: Home,        label: 'Delivered',        done: false },
];

const WA_MSG = (orderId) => encodeURIComponent(
  `Hi Vibhinta Finery! 🌸 I placed an order (ID: ${orderId}) and would like to check its status. Thank you!`
);

export default function OrderConfirmPage() {
  const { orderId } = useParams();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(orderId).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <main className="page-enter" style={{ paddingTop: '136px', paddingBottom: '6rem', background: 'var(--ivory)' }}>
      <div className="container" style={{ maxWidth: '680px', margin: '0 auto', padding: '0 1.5rem' }}>

        {/* ── Success Header ── */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{
            width: '72px', height: '72px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
            border: '2px solid #86efac',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.5rem',
            boxShadow: '0 4px 24px rgba(34,197,94,0.15)',
          }}>
            <CheckCircle size={32} color="#22c55e" strokeWidth={2} />
          </div>
          <span className="eyebrow" style={{ marginBottom: '0.75rem' }}>Order Confirmed</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'var(--charcoal)', fontWeight: 400, marginBottom: '0.75rem' }}>
            Thank you for shopping<br />
            <span style={{ color: 'var(--brand)', fontStyle: 'italic' }}>with Vibhinta Finery!</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.8 }}>
            Your order has been received. We'll process and dispatch it within 1–2 business days.
          </p>
        </div>

        {/* ── Order ID Card ── */}
        <div style={{
          background: 'white', border: '1px solid var(--border)',
          padding: '1.5rem 2rem', marginBottom: '2rem',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <p style={{ fontSize: '0.65rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.2em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            ORDER ID
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <code style={{
              fontFamily: 'monospace', fontSize: '0.9rem',
              color: 'var(--brand-deep)', fontWeight: 600,
              background: 'var(--brand-pale)', padding: '0.4rem 0.8rem',
              borderRadius: '3px', letterSpacing: '0.05em',
              wordBreak: 'break-all',
            }}>
              {orderId}
            </code>
            <button
              onClick={handleCopy}
              title="Copy order ID"
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.4rem 0.9rem', border: '1px solid var(--border)',
                background: copied ? '#f0fdf4' : 'white', cursor: 'pointer',
                fontSize: '0.72rem', color: copied ? '#22c55e' : 'var(--text-muted)',
                transition: 'all 0.2s', borderRadius: '3px',
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            Save this ID to track your order or contact us on WhatsApp.
          </p>
        </div>

        {/* ── Tracking Timeline ── */}
        <div style={{
          background: 'white', border: '1px solid var(--border)',
          padding: '1.75rem 2rem', marginBottom: '2rem',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <p style={{ fontSize: '0.65rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.2em', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            ORDER STATUS
          </p>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const isLast = i === STEPS.length - 1;
              return (
                <div key={step.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
                  {/* Connector line */}
                  {!isLast && (
                    <div style={{
                      position: 'absolute', top: '16px', left: '50%', right: '-50%',
                      height: '2px',
                      background: step.done ? 'var(--brand)' : 'var(--border)',
                      zIndex: 0,
                    }} />
                  )}
                  {/* Circle */}
                  <div style={{
                    width: '34px', height: '34px', borderRadius: '50%', zIndex: 1,
                    background: step.done ? 'var(--brand)' : 'var(--ivory-deep)',
                    border: `2px solid ${step.done ? 'var(--brand)' : 'var(--border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    marginBottom: '0.5rem', transition: 'all 0.3s',
                  }}>
                    <Icon size={15} color={step.done ? 'white' : 'var(--text-muted)'} strokeWidth={2} />
                  </div>
                  <p style={{ fontSize: '0.6rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.1em', color: step.done ? 'var(--brand)' : 'var(--text-muted)', textAlign: 'center' }}>
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1.5rem', textAlign: 'center', lineHeight: 1.7 }}>
            Estimated delivery: <strong style={{ color: 'var(--charcoal)' }}>3–7 business days</strong> across India.
          </p>
        </div>

        {/* ── Policy Reminder ── */}
        <div style={{
          background: 'var(--brand-pale)', border: '1px solid var(--brand-light)',
          borderLeft: '3px solid var(--brand)',
          padding: '1rem 1.25rem', marginBottom: '2rem',
        }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--brand-deep)', lineHeight: 1.7 }}>
            <strong>Store Policy Reminder:</strong> All sales are final — no returns, no cancellations, no COD.
            For any concerns, contact us within 24 hours of delivery.
          </p>
        </div>

        {/* ── Actions ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${WA_MSG(orderId)}`}
            target="_blank" rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem',
              padding: '1rem', background: '#25D366', color: 'white',
              fontSize: '0.75rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.15em',
              textDecoration: 'none', transition: 'opacity 0.2s',
              borderRadius: '2px',
            }}
          >
            <MessageCircle size={16} />
            Track Order on WhatsApp
          </a>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to="/shop" className="btn btn-brand" style={{ flex: 1, justifyContent: 'center' }}>
              <ShoppingBag size={14} /> Continue Shopping
            </Link>
            <Link to="/" className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
              <ArrowRight size={14} /> Go Home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
