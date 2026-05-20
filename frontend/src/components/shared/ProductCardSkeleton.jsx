import React from 'react';

/** Shimmer skeleton that matches a ProductCard shape */
const ProductCardSkeleton = () => (
  <div className="skeleton-card" style={{ display: 'block' }}>
    {/* Image placeholder */}
    <div className="skeleton-img" style={{ aspectRatio: '3/4', width: '100%' }} />
    {/* Text lines */}
    <div style={{ padding: '0.9rem 0 0.4rem' }}>
      <div className="skeleton-line" style={{ width: '45%', height: '10px', marginBottom: '0.5rem' }} />
      <div className="skeleton-line" style={{ width: '85%', height: '13px', marginBottom: '0.35rem' }} />
      <div className="skeleton-line" style={{ width: '65%', height: '13px', marginBottom: '0.65rem' }} />
      <div className="skeleton-line" style={{ width: '30%', height: '16px' }} />
    </div>

    <style>{`
      @keyframes shimmer {
        0%   { background-position: -400px 0; }
        100% { background-position: 400px 0; }
      }
      .skeleton-img,
      .skeleton-line {
        background: linear-gradient(90deg,
          var(--ivory-deep) 25%,
          var(--ivory-warm) 50%,
          var(--ivory-deep) 75%
        );
        background-size: 800px 100%;
        animation: shimmer 1.4s infinite linear;
        border-radius: 2px;
      }
    `}</style>
  </div>
);

export default ProductCardSkeleton;
