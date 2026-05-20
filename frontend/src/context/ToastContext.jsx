import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const ToastContext = createContext(null);

let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current[id]);
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  const show = useCallback((message, type = 'success', duration = 3500) => {
    const id = ++idCounter;
    setToasts(t => [...t.slice(-3), { id, message, type }]); // max 4 toasts
    timers.current[id] = setTimeout(() => dismiss(id), duration);
    return id;
  }, [dismiss]);

  const toast = {
    success: (msg, dur) => show(msg, 'success', dur),
    error:   (msg, dur) => show(msg, 'error',   dur ?? 5000),
    info:    (msg, dur) => show(msg, 'info',     dur),
    dismiss,
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div style={{
        position: 'fixed', bottom: '6rem', right: '1.5rem',
        zIndex: 9999,
        display: 'flex', flexDirection: 'column', gap: '0.65rem',
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

const CONFIG = {
  success: { bg: '#f0fdf4', border: '#86efac', text: '#166534', Icon: CheckCircle, iconColor: '#22c55e' },
  error:   { bg: '#fff1f2', border: '#fda4af', text: '#9f1239', Icon: AlertCircle,  iconColor: '#f43f5e' },
  info:    { bg: '#eff6ff', border: '#93c5fd', text: '#1e40af', Icon: Info,         iconColor: '#3b82f6' },
};

function ToastItem({ toast, onDismiss }) {
  const c = CONFIG[toast.type] || CONFIG.success;
  const { Icon } = c;

  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
        padding: '0.9rem 1rem 0.9rem 0.9rem',
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: '6px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
        minWidth: '260px', maxWidth: '340px',
        animation: 'toastSlideIn 0.35s cubic-bezier(0.34,1.56,0.64,1)',
        pointerEvents: 'all',
      }}
    >
      <Icon size={18} color={c.iconColor} style={{ flexShrink: 0, marginTop: '1px' }} strokeWidth={2} />
      <p style={{ flex: 1, fontSize: '0.84rem', color: c.text, lineHeight: 1.45, fontFamily: 'var(--font-sans)' }}>
        {toast.message}
      </p>
      <button
        onClick={() => onDismiss(toast.id)}
        style={{ color: c.text, opacity: 0.5, padding: '0.1rem', flexShrink: 0, cursor: 'pointer' }}
      >
        <X size={14} />
      </button>
      <style>{`
        @keyframes toastSlideIn {
          from { opacity: 0; transform: translateX(40px) scale(0.92); }
          to   { opacity: 1; transform: translateX(0)   scale(1); }
        }
      `}</style>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
