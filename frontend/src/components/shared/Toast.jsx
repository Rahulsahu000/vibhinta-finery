import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Toast notification
 * @param {{ message: string, type: 'success'|'error'|'info', onClose: () => void, duration?: number }} props
 */
const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  const timerRef = useRef(null);

  useEffect(() => {
    timerRef.current = setTimeout(onClose, duration);
    return () => clearTimeout(timerRef.current);
  }, [onClose, duration]);

  const colors = {
    success: { bg: '#e8f5e9', border: '#a5d6a7', text: '#2e7d32', icon: '✓' },
    error:   { bg: 'var(--brand-pale)', border: 'var(--brand)', text: 'var(--brand-deep)', icon: '✕' },
    info:    { bg: '#e3f2fd', border: '#90caf9', text: '#1565c0', icon: 'ℹ' },
  };
  const c = colors[type];

  return (
    <div style={{
      position: 'fixed',
      bottom: '5.5rem',
      right: '2rem',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.9rem 1.25rem',
      background: c.bg,
      border: `1px solid ${c.border}`,
      borderRadius: '4px',
      boxShadow: 'var(--shadow-md)',
      minWidth: '260px',
      maxWidth: '360px',
      animation: 'fadeInUp 0.3s var(--ease-luxury)',
    }}>
      <span style={{
        width: '22px', height: '22px',
        background: c.border,
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.7rem', fontWeight: 700, color: 'white',
        flexShrink: 0,
      }}>
        {c.icon}
      </span>
      <span style={{ fontSize: '0.85rem', color: c.text, flex: 1, lineHeight: 1.4 }}>
        {message}
      </span>
      <button
        onClick={onClose}
        aria-label="Close notification"
        style={{ color: c.text, opacity: 0.6, padding: '0.1rem', flexShrink: 0 }}
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default Toast;
