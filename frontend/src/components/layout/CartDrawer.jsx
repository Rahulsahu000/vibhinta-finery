import React from 'react';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../data/products';

const CartDrawer = ({ isOpen, onClose }) => {
  const { items, removeItem, updateQty, total, count } = useCart();

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 1999,
          background: 'rgba(28,24,20,0.5)',
          backdropFilter: 'blur(4px)',
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'all' : 'none',
          transition: 'opacity 0.4s ease',
        }}
      />

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '420px', maxWidth: '100vw',
        background: 'var(--ivory)',
        zIndex: 2000,
        transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.45s var(--ease-luxury)',
        display: 'flex', flexDirection: 'column',
        borderLeft: '1px solid var(--border)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '1.5rem 2rem',
          borderBottom: '1px solid var(--border)',
        }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--brand)' }}>
              Your Bag
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {count} {count === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button onClick={onClose}
            style={{ color: 'var(--text-muted)', padding: '0.25rem', transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--brand)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
          >
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem 2rem' }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: '5rem' }}>
              <ShoppingBag size={44} color="var(--brand-light)" strokeWidth={1.2} style={{ margin: '0 auto 1.25rem' }} />
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--charcoal)', marginBottom: '0.5rem' }}>
                Your bag is empty
              </p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '2rem' }}>
                Add some trendy pieces! 🌸
              </p>
              <Link to="/shop" onClick={onClose} className="btn btn-brand">
                Shop Now <ArrowRight size={13} />
              </Link>
            </div>
          ) : (
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {items.map(item => {
                const itemKey = item._key || item.id;
                return (
                  <li key={itemKey} style={{
                    display: 'flex', gap: '1rem',
                    paddingBottom: '1.5rem',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    {/* Thumb */}
                    <Link to={`/product/${item.id}`} onClick={onClose}
                      style={{ flexShrink: 0, width: '90px', height: '110px', overflow: 'hidden', background: 'var(--ivory-warm)' }}>
                      <img
                        src={item.image} alt={item.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </Link>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      <p style={{ fontFamily: 'var(--font-sans)', fontSize: '0.88rem', color: 'var(--charcoal)', fontWeight: 500, lineHeight: 1.35 }}>
                        {item.name}
                      </p>
                      {item.selectedSize && (
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Size: {item.selectedSize}</p>
                      )}
                      <p style={{ color: 'var(--brand)', fontSize: '0.9rem', fontWeight: 700 }}>
                        {formatPrice(item.price)}
                      </p>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: 'auto' }}>
                        {/* Qty control */}
                        <div style={{
                          display: 'flex', alignItems: 'center',
                          border: '1px solid var(--border)',
                        }}>
                          <button onClick={() => updateQty(itemKey, item.qty - 1)}
                            style={{ padding: '0.3rem 0.6rem', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                            <Minus size={12} />
                          </button>
                          <span style={{ padding: '0 0.5rem', fontSize: '0.82rem', fontWeight: 600 }}>
                            {item.qty}
                          </span>
                          <button onClick={() => updateQty(itemKey, item.qty + 1)}
                            style={{ padding: '0.3rem 0.6rem', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                            <Plus size={12} />
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(itemKey)}
                          style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}>
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '1.5rem 2rem', borderTop: '1px solid var(--border)' }}>
            {/* Subtotal */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Subtotal</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--brand)', fontWeight: 500 }}>
                {formatPrice(total)}
              </span>
            </div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              Shipping calculated at checkout · No COD
            </p>

            <Link to="/bag" onClick={onClose} className="btn btn-brand" style={{ width: '100%', justifyContent: 'center' }}>
              Proceed to Checkout <ArrowRight size={13} />
            </Link>
            <button onClick={onClose} style={{
              width: '100%', marginTop: '0.75rem', fontSize: '0.72rem',
              color: 'var(--text-muted)', letterSpacing: '0.1em',
              textTransform: 'uppercase', textDecoration: 'underline',
              background: 'none', border: 'none', cursor: 'pointer',
            }}>
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
