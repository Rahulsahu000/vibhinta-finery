import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShoppingBag, Heart, Star, Truck, RefreshCw,
  Shield, ChevronDown, ChevronUp, ArrowRight,
  MessageCircle,
} from 'lucide-react';

// Inline Instagram icon (not in this version of lucide-react)
const InstagramIcon = ({ size = 16, color = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);
import { formatPrice, WHATSAPP_NUMBER, buildWhatsAppLink } from '../data/products';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useProduct } from '../hooks/useProduct';
import ProductCard from '../components/shared/ProductCard';
import ProductCardSkeleton from '../components/shared/ProductCardSkeleton';
import { TiltCard3D } from '../components/shared/Interactive3D';
import SizeGuide from '../components/shared/SizeGuide';

/* Recently viewed — localStorage persistence */
function useRecentlyViewed(currentId) {
  useEffect(() => {
    if (!currentId) return;
    const key = 'vf_recently_viewed';
    const prev = JSON.parse(localStorage.getItem(key) || '[]');
    const next = [currentId, ...prev.filter(id => id !== currentId)].slice(0, 8);
    localStorage.setItem(key, JSON.stringify(next));
  }, [currentId]);
}

/* Skeleton for the product detail layout */
function ProductPageSkeleton() {
  return (
    <div className="page-enter" style={{ paddingTop: '136px' }}>
      <div className="container" style={{ paddingBottom: '6rem' }}>
        <div className="product-detail-grid">
          <div>
            <div style={{ aspectRatio: '3/4', background: 'var(--ivory-deep)', borderRadius: '2px' }}
              className="skeleton-img" />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              {[1,2,3].map(i => <div key={i} style={{ width: '72px', height: '90px' }} className="skeleton-img" />)}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {[120, 200, 80, 60, 100, 50].map((w, i) => (
              <div key={i} className="skeleton-line" style={{ width: `${w}px`, height: i === 1 ? '28px' : '16px' }} />
            ))}
          </div>
        </div>
      </div>
      <style>{`
        @keyframes shimmer { 0% { background-position: -400px 0; } 100% { background-position: 400px 0; } }
        .skeleton-img, .skeleton-line {
          background: linear-gradient(90deg, var(--ivory-deep) 25%, var(--ivory-warm) 50%, var(--ivory-deep) 75%);
          background-size: 800px 100%; animation: shimmer 1.4s infinite linear; border-radius: 2px;
        }
      `}</style>
    </div>
  );
}

const AccordionSection = ({ sectionId, title, openId, setOpenId, children }) => {
  const isOpen = openId === sectionId;
  return (
    <div style={{ borderBottom: '1px solid var(--border)' }}>
      <button
        onClick={() => setOpenId(isOpen ? null : sectionId)}
        style={{
          width: '100%', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', padding: '1.1rem 0',
          fontFamily: 'var(--font-sans)', fontSize: '0.85rem',
          fontWeight: 600, color: 'var(--charcoal)',
          background: 'none', border: 'none', cursor: 'pointer',
        }}
      >
        {title}
        {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
      </button>
      {isOpen && (
        <div style={{
          padding: '0.25rem 0 1.25rem',
          fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.8,
          animation: 'fadeInUp 0.25s ease',
        }}>
          {children}
        </div>
      )}
    </div>
  );
};

export default function ProductPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { toggle, isWishlisted } = useWishlist();
  const toast = useToast();
  const { product, relatedProducts, loading, error } = useProduct(id);

  const [selectedSize, setSelectedSize] = useState('');
  const [qty, setQty]                   = useState(1);
  const [activeImg, setActiveImg]       = useState(0);
  const [sizeError, setSizeError]       = useState(false);
  const [openSection, setOpenSection]   = useState('desc');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useRecentlyViewed(id);

  // Reset size when product changes
  useEffect(() => { setSelectedSize(''); setActiveImg(0); }, [id]);

  if (loading) return <ProductPageSkeleton />;

  if (error || !product) {
    return (
      <div style={{ paddingTop: '160px', textAlign: 'center', padding: '10rem 2rem' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--brand)', marginBottom: '1rem' }}>
          Product not found
        </h2>
        <Link to="/shop" className="btn btn-brand">
          Back to Shop <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const wished   = isWishlisted(product.id);
  const defaultImage = 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80';
  const images   = (product.images && product.images.length > 0 && product.images[0])
    ? product.images.map(img => img || defaultImage)
    : [product.image || defaultImage];
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToBag = () => {
    if (product.sizes?.length > 1 && !selectedSize) {
      setSizeError(true);
      setTimeout(() => setSizeError(false), 2500);
      toast.error('Please select a size first');
      return;
    }
    addItem({ ...product, selectedSize: selectedSize || product.sizes?.[0] || '' }, qty);
    toast.success(`${product.name.split('—')[0].trim()} added to your bag! 🛍️`);
  };

  const handleWishlist = () => {
    toggle(product);
    toast.info(wished ? 'Removed from wishlist' : 'Saved to wishlist 💜');
  };

  return (
    <div className="page-enter" style={{ paddingTop: '136px' }}>
      <title>{product.name} — Vibhinta Finery</title>

      {/* Size Guide Modal */}
      {sizeGuideOpen && <SizeGuide onClose={() => setSizeGuideOpen(false)} />}

      {/* Breadcrumb */}
      <div className="container" style={{ paddingBottom: '0.75rem' }}>
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
          <span>/</span>
          <Link to="/shop" style={{ color: 'var(--text-muted)' }}>Shop</Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} style={{ color: 'var(--text-muted)' }}>{product.subcategory}</Link>
          <span>/</span>
          <span style={{ color: 'var(--charcoal)' }}>{product.name}</span>
        </nav>
      </div>

      <div className="container" style={{ paddingBottom: '6rem' }}>
        <div className="product-detail-grid" style={{ alignItems: 'start' }}>

          {/* ── LEFT: Image Gallery ── */}
          <div>
            <div style={{
              aspectRatio: '3/4', overflow: 'hidden',
              background: 'var(--ivory-warm)',
              position: 'relative',
              marginBottom: '0.75rem',
              cursor: 'zoom-in',
            }}>
              <img
                src={images[activeImg]} alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease, opacity 0.3s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
              />
              {/* Badges */}
              <div style={{ position: 'absolute', top: '1rem', left: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {product.new && <span className="badge badge-brand">NEW IN</span>}
                {discount >= 15 && <span className="badge badge-sale">{discount}% OFF</span>}
                {product.badge && !product.new && <span className="badge badge-dark">{product.badge}</span>}
              </div>
              {/* Image count */}
              {images.length > 1 && (
                <div style={{
                  position: 'absolute', bottom: '0.75rem', right: '0.75rem',
                  background: 'rgba(0,0,0,0.5)', color: 'white',
                  fontSize: '0.65rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.1em',
                  padding: '0.25rem 0.6rem', borderRadius: '20px',
                }}>
                  {activeImg + 1}/{images.length}
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImg(i)}
                    style={{
                      width: '72px', height: '90px',
                      border: `2px solid ${activeImg === i ? 'var(--brand)' : 'transparent'}`,
                      outline: activeImg === i ? 'none' : '1px solid var(--border)',
                      overflow: 'hidden', padding: 0, cursor: 'pointer',
                      transition: 'border-color 0.25s',
                    }}>
                    <img src={img} alt={`View ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── RIGHT: Product Details ── */}
          <div style={{ position: 'sticky', top: '136px' }}>
            <span className="eyebrow" style={{ marginBottom: '0.75rem' }}>{product.subcategory}</span>

            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)',
              color: 'var(--charcoal)', fontWeight: 500, lineHeight: 1.25,
              marginBottom: '1rem',
            }}>
              {product.name}
            </h1>

            {/* Stars */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', gap: '0.15rem' }}>
                {[1,2,3,4,5].map(s => <Star key={s} size={13} fill="var(--brand)" stroke="var(--brand)" />)}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>4.9 · 38 reviews</span>
            </div>

            {/* Price */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem', marginBottom: '2rem' }}>
              <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '1.7rem', color: 'var(--brand)' }}>
                {formatPrice(product.price)}
              </span>
              {product.originalPrice && (
                <>
                  <span style={{ fontSize: '1rem', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="badge badge-sale">{discount}% off</span>
                </>
              )}
            </div>

            {/* Size selector */}
            {product.sizes?.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--charcoal)' }}>
                    Size {selectedSize && `— ${selectedSize}`}
                  </span>
                  <button onClick={() => setSizeGuideOpen(true)}
                    style={{ fontSize: '0.72rem', color: 'var(--brand)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}>
                    Size Guide
                  </button>
                </div>

                {sizeError && (
                  <p style={{ fontSize: '0.75rem', color: 'var(--brand)', marginBottom: '0.6rem', fontWeight: 500 }}>
                    ⚠ Please select a size
                  </p>
                )}

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => { setSelectedSize(size); setSizeError(false); }}
                      style={{
                        minWidth: '48px', height: '42px', padding: '0 0.85rem',
                        border: `1.5px solid ${selectedSize === size ? 'var(--brand)' : 'var(--border-dark)'}`,
                        background: selectedSize === size ? 'var(--brand-pale)' : 'white',
                        color: selectedSize === size ? 'var(--brand)' : 'var(--text-secondary)',
                        fontFamily: 'var(--font-sans)', fontSize: '0.82rem', fontWeight: 500,
                        cursor: 'pointer', transition: 'all 0.25s',
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty + Add to Bag */}
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border-dark)', background: 'white' }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontSize: '1.1rem', background: 'none', border: 'none', cursor: 'pointer' }}>−</button>
                <span style={{ padding: '0 1rem', fontWeight: 600 }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)}
                  style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', fontSize: '1.1rem', background: 'none', border: 'none', cursor: 'pointer' }}>+</button>
              </div>

              <button onClick={handleAddToBag} className="btn btn-brand" style={{ flex: 1, justifyContent: 'center' }}>
                <ShoppingBag size={15} /> Add to Bag
              </button>

              <button onClick={handleWishlist}
                title={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                style={{
                  width: '50px', height: '50px',
                  border: `1.5px solid ${wished ? 'var(--brand)' : 'var(--border-dark)'}`,
                  background: wished ? 'var(--brand-pale)' : 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', transition: 'all 0.25s', flexShrink: 0,
                }}>
                <Heart size={18} strokeWidth={1.8}
                  style={{ fill: wished ? 'var(--brand)' : 'none', stroke: wished ? 'var(--brand)' : 'var(--charcoal)', transition: 'all 0.25s' }} />
              </button>
            </div>

            {/* WhatsApp Quick Order */}
            <a
              href={buildWhatsAppLink(product, selectedSize)}
              target="_blank" rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                padding: '0.75rem', border: '1.5px solid #25D366',
                color: '#25D366', textDecoration: 'none',
                fontSize: '0.72rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.12em',
                marginBottom: '1.5rem', transition: 'all 0.25s', background: 'white',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#25D366'; e.currentTarget.style.color = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#25D366'; }}
            >
              <MessageCircle size={14} />
              Order via WhatsApp
            </a>

            {/* Trust badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '2rem' }}>
              {[
                { Icon: Truck,     t: 'Pan-India Shipping', s: 'Fast delivery' },
                { Icon: Shield,    t: 'Secure Payment',     s: 'Encrypted checkout' },
                { Icon: RefreshCw, t: 'Careful Packing',    s: 'Order care' },
              ].map(({ Icon, t, s }) => (
                <div key={t} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: '0.35rem', padding: '0.85rem 0.5rem',
                  background: 'var(--ivory-warm)', border: '1px solid var(--border)',
                  textAlign: 'center',
                }}>
                  <Icon size={16} color="var(--brand)" strokeWidth={1.5} />
                  <p style={{ fontSize: '0.67rem', fontWeight: 600, color: 'var(--charcoal)' }}>{t}</p>
                  <p style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{s}</p>
                </div>
              ))}
            </div>

            {/* Accordions */}
            <div style={{ borderTop: '1px solid var(--border)' }}>
              <AccordionSection sectionId="desc" title="Product Details" openId={openSection} setOpenId={setOpenSection}>
                <p>{product.description || 'Beautiful, comfortable and trendy.'}</p>
                {product.material && (
                  <p style={{ marginTop: '0.75rem' }}>
                    <strong style={{ color: 'var(--charcoal)' }}>Fabric:</strong> {product.material}
                  </p>
                )}
              </AccordionSection>

              <AccordionSection sectionId="care" title="Care Instructions" openId={openSection} setOpenId={setOpenSection}>
                <p>{product.careInstructions || product.care || 'Machine wash cold. Gentle cycle. Do not bleach. Tumble dry low. Iron on low heat.'}</p>
              </AccordionSection>

              <AccordionSection sectionId="shipping" title="Shipping & Policy" openId={openSection} setOpenId={setOpenSection}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <p>✅ All-India delivery available</p>
                  <p>🚫 <strong>No Cash on Delivery (COD)</strong></p>
                  <p>❌ <strong>No Returns or Exchanges</strong></p>
                  <p>🔒 <strong>No Cancellations</strong> after order placement</p>
                  <p style={{ marginTop: '0.5rem' }}>Estimated delivery: 4–7 business days</p>
                </div>
              </AccordionSection>

              {(product.videoUrl || product.video || product.instaRefUrl || product.instaRef) && (
                <AccordionSection sectionId="insta" title="See It on Instagram" openId={openSection} setOpenId={setOpenSection}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <InstagramIcon size={16} color="#e1306c" />
                    <div>
                      <p>Watch the reel on our Instagram for styling inspiration.</p>
                      {(product.instaRefUrl || product.instaRef) && (
                        <a href={product.instaRefUrl || product.instaRef} target="_blank" rel="noopener noreferrer"
                          style={{ color: 'var(--brand)', textDecoration: 'underline', fontSize: '0.82rem' }}>
                          View on @vibhinta.finery →
                        </a>
                      )}
                    </div>
                  </div>
                </AccordionSection>
              )}
            </div>
          </div>
        </div>

        {/* ── Related Products ── */}
        {(loading || relatedProducts.length > 0) && (
          <div style={{ marginTop: '6rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--charcoal)', fontWeight: 400 }}>
                You May Also Like
              </h2>
              <Link to={`/shop?category=${product.category}`} className="btn btn-outline" style={{ fontSize: '0.6rem' }}>
                View All <ArrowRight size={12} />
              </Link>
            </div>
            <div className="product-grid">
              {relatedProducts.length > 0
                ? relatedProducts.map(p => (
                    <TiltCard3D key={p.id} intensity={8}>
                      <ProductCard product={p} />
                    </TiltCard3D>
                  ))
                : Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
