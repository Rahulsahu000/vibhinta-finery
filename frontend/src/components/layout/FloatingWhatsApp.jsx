import React, { useState, useEffect } from 'react';
import { WHATSAPP_NUMBER } from '../../data/products';

const WHATSAPP_MSG = encodeURIComponent(
  'Hi Vibhinta Finery! 🌸 I need help with my order / have a query. Please assist!'
);
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MSG}`;

const FloatingWhatsApp = () => {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 300);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          zIndex: 9000,
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          background: '#25D366',
          color: 'white',
          borderRadius: '50px',
          padding: hovered ? '0.75rem 1.25rem 0.75rem 1rem' : '0.85rem',
          boxShadow: '0 4px 20px rgba(37,211,102,0.45)',
          textDecoration: 'none',
          transition: 'all 0.35s cubic-bezier(0.34,1.56,0.64,1)',
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.8)',
          pointerEvents: visible ? 'all' : 'none',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
        }}
      >
        {/* WhatsApp SVG icon */}
        <svg viewBox="0 0 32 32" width="22" height="22" fill="white" style={{ flexShrink: 0 }}>
          <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.37.627 4.587 1.72 6.507L2.667 29.333l7.04-1.68A13.28 13.28 0 0016.004 29.333c7.36 0 13.329-5.973 13.329-13.333S23.364 2.667 16.004 2.667zm0 24c-2.08 0-4.027-.56-5.707-1.52l-.413-.24-4.187 1.013.987-4.08-.267-.427A10.627 10.627 0 015.333 16c0-5.893 4.773-10.667 10.667-10.667S26.667 10.107 26.667 16 21.893 26.667 16 26.667zm5.84-7.973c-.32-.16-1.893-.933-2.187-1.04-.293-.107-.507-.16-.72.16-.213.32-.827 1.04-1.013 1.253-.187.213-.373.24-.693.08-.32-.16-1.36-.507-2.587-1.6-.96-.853-1.6-1.907-1.787-2.227-.187-.32-.02-.493.14-.653.147-.143.32-.373.48-.56.16-.187.213-.32.32-.533.107-.213.053-.4-.027-.56-.08-.16-.72-1.733-.987-2.373-.26-.627-.52-.533-.72-.547h-.613c-.213 0-.56.08-.853.4-.293.32-1.12 1.093-1.12 2.667 0 1.573 1.147 3.093 1.307 3.307.16.213 2.253 3.44 5.467 4.827.763.333 1.36.533 1.827.68.76.24 1.467.213 2.013.133.613-.093 1.893-.773 2.16-1.52.267-.747.267-1.387.187-1.52-.08-.133-.28-.213-.6-.373z"/>
        </svg>

        {/* Expandable label */}
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: '0.8rem',
          fontWeight: 600,
          letterSpacing: '0.02em',
          maxWidth: hovered ? '120px' : '0',
          opacity: hovered ? 1 : 0,
          transition: 'max-width 0.35s ease, opacity 0.25s ease',
          overflow: 'hidden',
        }}>
          Chat with us
        </span>
      </a>

      {/* Pulse ring animation */}
      <style>{`
        @keyframes whatsappPulse {
          0%   { transform: scale(1);   opacity: 0.6; }
          70%  { transform: scale(1.6); opacity: 0; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        .wa-pulse {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: #25D366;
          z-index: 8999;
          animation: whatsappPulse 2s infinite;
          pointer-events: none;
          transition: opacity 0.3s;
        }
      `}</style>
      <div className="wa-pulse" style={{ opacity: visible ? 1 : 0 }} />
    </>
  );
};

export default FloatingWhatsApp;
