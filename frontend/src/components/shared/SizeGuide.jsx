import React, { useState } from 'react';
import { X } from 'lucide-react';

/**
 * SizeGuide modal — clothing sizes + how to measure
 */
const SizeGuide = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('clothing');

  const clothingSizes = [
    { size: 'XS', bust: '32', waist: '26', hip: '35' },
    { size: 'S',  bust: '34', waist: '28', hip: '37' },
    { size: 'M',  bust: '36', waist: '30', hip: '39' },
    { size: 'L',  bust: '38', waist: '32', hip: '41' },
    { size: 'XL', bust: '40', waist: '34', hip: '43' },
    { size: '2XL',bust: '42', waist: '36', hip: '45' },
    { size: '3XL',bust: '44', waist: '38', hip: '47' },
  ];

  const tabs = [
    { id: 'clothing', label: 'Clothing Sizes' },
    { id: 'measure',  label: 'How to Measure' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0,
          background: 'rgba(28,24,20,0.6)',
          backdropFilter: 'blur(4px)',
          zIndex: 9500,
          animation: 'fadeIn 0.2s ease',
        }}
      />

      {/* Modal */}
      <div style={{
        position: 'fixed',
        top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        zIndex: 9600,
        background: 'white',
        width: 'min(560px, 95vw)',
        maxHeight: '85vh',
        overflowY: 'auto',
        animation: 'scaleIn 0.25s var(--ease-out-expo)',
        borderTop: '3px solid var(--brand)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '1.5rem 2rem',
          borderBottom: '1px solid var(--border)',
          position: 'sticky', top: 0, background: 'white', zIndex: 1,
        }}>
          <div>
            <span className="eyebrow" style={{ marginBottom: '0.2rem' }}>Vibhinta Finery</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--charcoal)', fontWeight: 500 }}>
              Size Guide
            </h2>
          </div>
          <button onClick={onClose} aria-label="Close size guide" style={{ padding: '0.5rem', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                flex: 1, padding: '0.85rem',
                fontFamily: 'var(--font-caps)', fontSize: '0.6rem',
                letterSpacing: '0.14em', textTransform: 'uppercase',
                background: 'none', border: 'none', cursor: 'pointer',
                color: activeTab === t.id ? 'var(--brand)' : 'var(--text-muted)',
                borderBottom: activeTab === t.id ? '2px solid var(--brand)' : '2px solid transparent',
                transition: 'all 0.2s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '2rem' }}>
          {activeTab === 'clothing' && (
            <>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
                All measurements are in <strong>inches</strong>. We recommend measuring yourself and comparing with the chart below.
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                  <thead>
                    <tr style={{ background: 'var(--ivory-warm)' }}>
                      {['Size', 'Bust', 'Waist', 'Hip'].map(h => (
                        <th key={h} style={{
                          padding: '0.75rem 1rem', textAlign: 'center',
                          fontFamily: 'var(--font-caps)', fontSize: '0.55rem',
                          letterSpacing: '0.14em', color: 'var(--charcoal)',
                          borderBottom: '2px solid var(--brand)',
                        }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {clothingSizes.map((row, i) => (
                      <tr key={row.size} style={{ background: i % 2 === 0 ? 'white' : 'var(--ivory-warm)' }}>
                        <td style={{ padding: '0.7rem 1rem', textAlign: 'center', fontWeight: 700, color: 'var(--brand)' }}>{row.size}</td>
                        <td style={{ padding: '0.7rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{row.bust}"</td>
                        <td style={{ padding: '0.7rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{row.waist}"</td>
                        <td style={{ padding: '0.7rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{row.hip}"</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '1.25rem', lineHeight: 1.7 }}>
                💡 <strong>Tip:</strong> If you're between sizes, size up for a relaxed fit or size down for a fitted look. Co-ord sets are best ordered in the same size.
              </p>
            </>
          )}

          {activeTab === 'measure' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {[
                {
                  label: '📏 Bust',
                  steps: 'Measure around the fullest part of your chest, keeping the tape parallel to the ground. Keep 2 fingers under the tape for comfort.',
                },
                {
                  label: '📏 Waist',
                  steps: 'Measure around your natural waistline — the narrowest part of your torso, usually about 1 inch above your navel.',
                },
                {
                  label: '📏 Hip',
                  steps: 'Stand with feet together. Measure around the fullest part of your hips and seat, about 7–9 inches below your waistline.',
                },
              ].map(item => (
                <div key={item.label} style={{
                  padding: '1.25rem',
                  background: 'var(--ivory-warm)',
                  borderLeft: '3px solid var(--brand)',
                }}>
                  <p style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--charcoal)', marginBottom: '0.5rem' }}>
                    {item.label}
                  </p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                    {item.steps}
                  </p>
                </div>
              ))}

              <div style={{
                padding: '1rem',
                background: 'var(--brand-pale)',
                border: '1px solid var(--border)',
                fontSize: '0.78rem',
                color: 'var(--brand-deep)',
                lineHeight: 1.7,
              }}>
                📱 <strong>Still unsure?</strong> DM us your measurements on{' '}
                <a
                  href="https://www.instagram.com/vibhinta.finery/"
                  target="_blank" rel="noopener noreferrer"
                  style={{ color: 'var(--brand)', textDecoration: 'underline' }}
                >
                  @vibhinta.finery
                </a>{' '}
                and we'll help you pick the right size!
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
      `}</style>
    </>
  );
};

export default SizeGuide;
