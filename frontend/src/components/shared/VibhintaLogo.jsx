import React from 'react';

/**
 * VibhintaLogo — Full brand SVG mark
 * @param {'light'|'dark'|'gold'} variant  
 * @param {number} width - px width
 */
const VibhintaLogo = ({ variant = 'dark', width = 200 }) => {
  const primary = variant === 'light' ? '#FDFAF7' : variant === 'brand' ? '#C94F6B' : '#1C1814';
  const accent  = variant === 'light' ? '#F5C0CE' : '#C94F6B';
  const ratio   = 3.8; // w:h
  const h = Math.round(width / ratio);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 380 100"
      width={width}
      height={h}
      style={{ display: 'block' }}
      aria-label="Vibhinta Finery"
      role="img"
    >
      {/* Left ornament */}
      <g transform="translate(8, 50)">
        <line x1="0" y1="0" x2="22" y2="0" stroke={accent} strokeWidth="0.8" />
        <polygon points="22,0 28,-4 28,4" fill={accent} />
      </g>

      {/* Right ornament */}
      <g transform="translate(372, 50)">
        <line x1="0" y1="0" x2="-22" y2="0" stroke={accent} strokeWidth="0.8" />
        <polygon points="-22,0 -28,-4 -28,4" fill={accent} />
      </g>

      {/* ── VIBHINTA ── */}
      <text
        x="190"
        y="45"
        textAnchor="middle"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="28"
        fontWeight="600"
        letterSpacing="10"
        fill={primary}
      >
        VIBHINTA
      </text>

      {/* Gold divider line with diamond */}
      <line x1="60" y1="57" x2="155" y2="57" stroke={accent} strokeWidth="0.6" />
      <polygon points="190,53 194,57 190,61 186,57" fill={accent} />
      <line x1="225" y1="57" x2="320" y2="57" stroke={accent} strokeWidth="0.6" />

      {/* ── FINERY ── */}
      <text
        x="190"
        y="78"
        textAnchor="middle"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="13"
        fontWeight="400"
        letterSpacing="12"
        fill={accent}
      >
        FINERY
      </text>
    </svg>
  );
};

export default VibhintaLogo;
