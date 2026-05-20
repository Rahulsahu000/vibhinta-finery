import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight, MessageCircle } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPrice, WHATSAPP_NUMBER } from '../data/products';

const WishlistPage = () => {
  const { wishlist, toggle } = useWishlist();
  const { addItem } = useCart();
  const toast = useToast();

  const handleMoveToBag = (product) => {
    addItem({ ...product, selectedSize: product.sizes?.[0] || 'Free Size' });
    toggle(product);
    toast.success(`${product.name.split('—')[0].trim()} moved to bag! 🛍️`);
  };

  const handleRemove = (product) => {
    toggle(product);
    toast.info('Removed from wishlist');
  };

  const handleShareWhatsApp = () => {
    const list = wishlist.map(p => `• ${p.name} — ₹${p.price}`).join('\n');
    const msg = `Hi Vibhinta Finery! 🌸\n\nI'd like to order these items from my wishlist:\n\n${list}\n\nPlease confirm availability. Thank you! ✨`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
  };


  if (wishlist.length === 0) {
    return (
      <div className="page-enter" style={{
        paddingTop: '108px', minHeight: '70vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Heart size={56} color="var(--brand-light)" strokeWidth={1} style={{ marginBottom: '1.5rem' }} />
          <h1 style={{
            fontFamily: 'var(--font-display)', fontSize: '2.2rem',
            color: 'var(--charcoal)', fontWeight: 400, marginBottom: '0.75rem',
          }}>
            Your Wishlist is Empty
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.8 }}>
            Save the pieces you love and come back when you're ready to shop!
          </p>
          <Link to="/shop" className="btn btn-brand">
            Browse Collection <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter" style={{ paddingTop: '108px' }}>
      <div className="container" style={{ paddingBottom: '5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="eyebrow">Your Wishlist</span>
            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: '2.5rem',
              color: 'var(--charcoal)', fontWeight: 400, marginTop: '0.5rem',
            }}>
              Saved Items ({wishlist.length})
            </h1>
          </div>
          <button
            onClick={handleShareWhatsApp}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.75rem 1.25rem',
              background: '#25D366', color: 'white', border: 'none',
              fontSize: '0.72rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.12em',
              cursor: 'pointer', borderRadius: '2px', transition: 'opacity 0.2s',
            }}
            title="Order all wishlist items via WhatsApp"
          >
            <MessageCircle size={14} />
            Order All via WhatsApp
          </button>
        </div>

        {/* Product Grid */}
        <div className="product-grid">
          {wishlist.map(product => {
            const discount = product.originalPrice
              ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
              : 0;

            return (
              <div key={product.id} style={{
                background: 'white',
                border: '1px solid var(--border)',
                overflow: 'hidden',
                transition: 'box-shadow 0.3s',
              }}>
                {/* Image */}
                <Link to={`/product/${product.id}`} style={{ display: 'block', position: 'relative' }}>
                  <img
                    src={product.image} alt={product.name}
                    style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover' }}
                  />
                  {discount >= 10 && (
                    <span className="badge badge-sale" style={{
                      position: 'absolute', top: '0.75rem', left: '0.75rem',
                    }}>
                      {discount}% OFF
                    </span>
                  )}
                </Link>

                {/* Info */}
                <div style={{ padding: '1.25rem' }}>
                  <p style={{
                    fontFamily: 'var(--font-caps)', fontSize: '0.55rem',
                    letterSpacing: '0.15em', color: 'var(--text-muted)',
                    marginBottom: '0.3rem',
                  }}>
                    {product.subcategory}
                  </p>
                  <Link to={`/product/${product.id}`} style={{
                    fontFamily: 'var(--font-display)', fontSize: '1rem',
                    color: 'var(--charcoal)', fontWeight: 500,
                    lineHeight: 1.3, display: 'block', marginBottom: '0.75rem',
                  }}>
                    {product.name}
                  </Link>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '1rem' }}>
                    <span style={{ fontWeight: 700, color: 'var(--brand)', fontSize: '1.1rem' }}>
                      {formatPrice(product.price)}
                    </span>
                    {product.originalPrice && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                        {formatPrice(product.originalPrice)}
                      </span>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      onClick={() => handleMoveToBag(product)}
                      className="btn btn-brand"
                      style={{ flex: 1, justifyContent: 'center', fontSize: '0.72rem', padding: '0.65rem' }}
                    >
                      <ShoppingBag size={13} /> Move to Bag
                    </button>
                    <button
                      onClick={() => handleRemove(product)}
                      style={{
                        width: '40px', height: '40px',
                        border: '1px solid var(--border-dark)',
                        background: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', transition: 'all 0.2s',
                        flexShrink: 0,
                      }}
                      title="Remove from Wishlist"
                    >
                      <Trash2 size={14} color="var(--text-muted)" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;
