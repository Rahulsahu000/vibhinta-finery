import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice } from '../../data/products';

const ProductCard = ({ product }) => {
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const [added, setAdded] = useState(false);

  const wished = isWishlisted(product.id);

  const handleAdd = (e) => {
    e.preventDefault();
    addItem(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggle(product);
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link
      to={`/product/${product.id}`}
      className="product-card"
      style={{ display: 'block', textDecoration: 'none', color: 'inherit', position: 'relative' }}
    >
      {/* Image wrapper */}
      <div style={{
        position: 'relative',
        aspectRatio: '3/4',
        overflow: 'hidden',
        background: '#F7F4EF',
      }}>
        <img
          src={product.image || 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80'}
          alt={product.name}
          loading="lazy"
          style={{
            width: '100%', height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.55s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          }}
          className="product-img"
        />

        {/* Badges */}
        <div style={{
          position: 'absolute', top: '0.85rem', left: '0.85rem',
          display: 'flex', flexDirection: 'column', gap: '0.35rem',
        }}>
          {product.new && (
            <span className="badge badge-brand">NEW</span>
          )}
          {product.badge && !product.new && (
            <span className="badge badge-dark">{product.badge}</span>
          )}
          {discount >= 15 && (
            <span className="badge badge-sale">{discount}% OFF</span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          className={`wishlist-btn ${wished ? 'active' : ''}`}
          style={{ position: 'absolute', top: '0.85rem', right: '0.85rem' }}
          title={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={15} strokeWidth={1.8}
            style={{
              fill: wished ? 'var(--brand)' : 'none',
              stroke: wished ? 'var(--brand)' : 'var(--charcoal)',
              transition: 'all 0.25s',
            }}
          />
        </button>

        {/* Add to Bag hover overlay */}
        <div className="card-add-overlay">
          <button
            onClick={handleAdd}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              background: added ? 'var(--brand)' : 'var(--charcoal)',
              color: 'white', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-caps)', fontSize: '0.6rem',
              letterSpacing: '0.16em', textTransform: 'uppercase',
              transition: 'background 0.3s',
              width: '100%', justifyContent: 'center',
            }}
          >
            <ShoppingBag size={13} />
            {added ? 'Added ✓' : 'Quick Add'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '0.9rem 0 0.4rem' }}>
        {product.subcategory && (
          <p style={{
            fontFamily: 'var(--font-caps)', fontSize: '0.5rem',
            letterSpacing: '0.18em', color: 'var(--brand)',
            marginBottom: '0.3rem', textTransform: 'uppercase',
          }}>
            {product.subcategory}
          </p>
        )}

        <h3 style={{
          fontFamily: 'var(--font-sans)', fontSize: '0.88rem',
          fontWeight: 500, color: 'var(--charcoal)',
          lineHeight: 1.4, marginBottom: '0.5rem',
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {product.name}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{
            fontFamily: 'var(--font-sans)', fontWeight: 700,
            fontSize: '0.95rem', color: 'var(--brand)',
          }}>
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && (
            <span style={{
              fontSize: '0.78rem', color: 'var(--text-muted)',
              textDecoration: 'line-through',
            }}>
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>
      </div>

      <style>{`
        .product-card:hover .product-img { transform: scale(1.06); }
        .card-add-overlay {
          position: absolute; bottom: 0; left: 0; right: 0;
          transform: translateY(100%);
          transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
        .product-card:hover .card-add-overlay { transform: translateY(0); }
      `}</style>
    </Link>
  );
};

export default ProductCard;
