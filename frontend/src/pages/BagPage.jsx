import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Minus, Plus, X, ArrowRight, Shield, Truck, Package,
  Loader2, Tag, ShoppingBag, Lock, Check, CreditCard,
} from 'lucide-react';
import { useCart }    from '../context/CartContext';
import { useAuth }    from '../context/AuthContext';
import { useToast }   from '../context/ToastContext';
import { formatPrice, WHATSAPP_NUMBER } from '../data/products';
import { saveOrder, validatePromoCode } from '../lib/supabase';

const FREE_SHIPPING = 799;
const STEPS = ['Your Bag', 'Delivery', 'Payment'];

/* ── Razorpay helper ─────────────────────────────────────── */
function loadRazorpay() {
  return new Promise(resolve => {
    if (window.Razorpay) { resolve(true); return; }
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

async function initiateRazorpay({ amount, orderId, customerName, customerEmail, customerPhone, onSuccess, onFailure }) {
  const loaded = await loadRazorpay();
  if (!loaded) { onFailure('Razorpay SDK failed to load.'); return; }

  const KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_placeholder';

  const options = {
    key:         KEY_ID,
    amount:      amount * 100, // paise
    currency:    'INR',
    name:        'Vibhinta Finery',
    description: `Order #${orderId?.slice(0, 8)?.toUpperCase() ?? ''}`,
    image:       '/logo192.png',
    order_id:    undefined, // Set if you create order server-side
    handler:     (response) => onSuccess(response),
    prefill: {
      name:    customerName,
      email:   customerEmail,
      contact: customerPhone,
    },
    notes:   { order_db_id: orderId },
    theme:   { color: '#C94F6B' },
    modal: {
      ondismiss: () => onFailure('Payment cancelled.'),
    },
  };

  const rz = new window.Razorpay(options);
  rz.on('payment.failed', (resp) => onFailure(resp.error?.description ?? 'Payment failed.'));
  rz.open();
}

/* ── Component ─────────────────────────────────────────── */
export default function BagPage() {
  const { items, removeItem, updateQty, total, clearCart } = useCart();
  const { user, isAuthenticated, profile, displayName } = useAuth();
  const toast   = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [deliveryForm, setDeliveryForm] = useState({
    name: '', email: '', phone: '', address: '', city: '', state: '', pincode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [promoCode, setPromoCode]   = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(10);
  const [promoLoading, setPromoLoading]   = useState(false);
  const [isSubmitting, setIsSubmitting]   = useState(false);

  // Pre-fill form from user profile
  useEffect(() => {
    if (isAuthenticated && user) {
      setDeliveryForm(prev => ({
        ...prev,
        name:  prev.name  || profile?.name  || displayName || '',
        email: prev.email || user.email || '',
        phone: prev.phone || profile?.phone || '',
      }));
    }
  }, [isAuthenticated, user, profile, displayName]);

  const shipping   = total >= FREE_SHIPPING ? 0 : 79;
  const discount   = promoApplied ? Math.round(total * promoDiscount / 100) : 0;
  const grandTotal = total - discount + shipping;

  // ── Promo ──────────────────────────────────────────────────
  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    const { valid, discountPct, error } = await validatePromoCode(promoCode);
    setPromoLoading(false);
    if (valid) {
      setPromoApplied(true);
      setPromoDiscount(discountPct);
      toast.success(`${discountPct}% off applied! 🎉`);
    } else {
      toast.error(error ?? 'Invalid promo code.');
    }
  };

  // ── Delivery validation ────────────────────────────────────
  const validateDelivery = () => {
    const { name, email, phone, address, city, state, pincode } = deliveryForm;
    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim() || !city.trim() || !state.trim() || !pincode.trim())
      return toast.error('Please fill in all delivery fields.'), false;
    if (!email.match(/^[^@]+@[^@]+\.[^@]+$/))
      return toast.error('Enter a valid email address.'), false;
    if (!/^\d{6}$/.test(pincode))
      return toast.error('Pincode must be 6 digits.'), false;
    return true;
  };

  // ── Place order (Razorpay flow) ────────────────────────────
  const handlePlaceOrder = async () => {
    setIsSubmitting(true);
    try {
      // 1. Save pending order to DB first
      const { orderId, error: orderError } = await saveOrder({
        deliveryForm, items, total, shipping, discount, grandTotal,
        paymentMethod, promoCode: promoApplied ? promoCode.toUpperCase() : '',
        userId: user?.id ?? null,
      });

      if (orderError && !orderId) throw orderError;
      const finalOrderId = orderId || `LOCAL-${Date.now()}`;

      if (paymentMethod === 'razorpay') {
        // 2. Open Razorpay checkout
        setIsSubmitting(false);
        await initiateRazorpay({
          amount: grandTotal,
          orderId: finalOrderId,
          customerName:  deliveryForm.name,
          customerEmail: deliveryForm.email,
          customerPhone: deliveryForm.phone,
          onSuccess: async (response) => {
            clearCart();
            toast.success('Payment successful! Order confirmed 🎉');
            navigate(`/order/${finalOrderId}`);
          },
          onFailure: (msg) => {
            toast.error(msg);
          },
        });
      } else {
        // WhatsApp-based payment
        clearCart();
        const whatsappMsg = encodeURIComponent(
          `🛍️ *New Order — Vibhinta Finery*\n\n` +
          `*Order ID:* ${finalOrderId.slice(0, 8).toUpperCase()}\n` +
          `*Name:* ${deliveryForm.name}\n*Phone:* ${deliveryForm.phone}\n*Email:* ${deliveryForm.email}\n` +
          `*Address:* ${deliveryForm.address}, ${deliveryForm.city}, ${deliveryForm.state} - ${deliveryForm.pincode}\n\n` +
          `*Items:*\n${items.map(i => `• ${i.name}${i.selectedSize ? ` (${i.selectedSize})` : ''} × ${i.qty} = ₹${i.price * i.qty}`).join('\n')}\n\n` +
          `*Total: ₹${grandTotal}*\n*Payment:* WhatsApp`
        );
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`, '_blank');
        toast.success('Order placed! Confirm via WhatsApp 🎉');
        navigate(`/order/${finalOrderId}`);
      }
    } catch (e) {
      toast.error('Something went wrong. Please try again.');
      console.error(e);
      setIsSubmitting(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  // Empty bag
  if (items.length === 0 && step === 0) {
    return (
      <div style={{ paddingTop: '136px', minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', textAlign: 'center', padding: '136px 2rem 4rem' }}>
        <ShoppingBag size={64} strokeWidth={0.8} color="var(--brand-light)" style={{ marginBottom: '1.5rem' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontStyle: 'italic', color: 'var(--charcoal)', marginBottom: '0.75rem' }}>Your Bag Is Empty</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Discover our latest collection and add your favourites.</p>
        <Link to="/shop" className="btn btn-brand">Browse Collection <ArrowRight size={15} /></Link>
      </div>
    );
  }

  return (
    <div className="page-enter" style={{ paddingTop: '128px', minHeight: '80vh', background: 'var(--ivory)', paddingBottom: '4rem' }}>
      <div className="container" style={{ maxWidth: '1200px' }}>

        {/* Page title */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontStyle: 'italic', color: 'var(--charcoal)', marginBottom: '0.5rem' }}>
            {STEPS[step]}
          </h1>

          {/* Step progress */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginTop: '1rem', maxWidth: '400px' }}>
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: i <= step ? 'var(--brand)' : 'var(--ivory-deep)',
                    color: i <= step ? 'white' : 'var(--text-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.65rem', fontWeight: 700, transition: 'all 0.3s',
                  }}>
                    {i < step ? <Check size={13} /> : i + 1}
                  </div>
                  <span style={{ fontSize: '0.58rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.1em', color: i <= step ? 'var(--brand)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {s}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ flex: 1, height: '2px', background: i < step ? 'var(--brand)' : 'var(--ivory-deep)', transition: 'background 0.4s', margin: '0 0.5rem', marginBottom: '1rem' }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', alignItems: 'start' }} className="bag-grid">

          {/* LEFT PANEL */}
          <div>
            {/* ── STEP 0: Cart items ── */}
            {step === 0 && (
              <div>
                {/* Free shipping bar */}
                {total < FREE_SHIPPING && (
                  <div style={{ padding: '0.85rem 1.25rem', background: 'var(--brand-pale)', border: '1px solid var(--border)', marginBottom: '1.25rem', fontSize: '0.78rem', color: 'var(--brand-deep)' }}>
                    🚚 Add <strong>₹{FREE_SHIPPING - total}</strong> more for FREE shipping!
                    <div style={{ marginTop: '0.4rem', height: '4px', background: 'var(--brand-light)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ width: `${Math.min(100, (total / FREE_SHIPPING) * 100)}%`, height: '100%', background: 'var(--brand)', transition: 'width 0.5s var(--ease-luxury)' }} />
                    </div>
                  </div>
                )}

                {/* Cart items list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                  {items.map((item, idx) => (
                    <CartItem key={item._key || item.id} item={item} onRemove={removeItem} onQtyChange={updateQty} isLast={idx === items.length - 1} />
                  ))}
                </div>

                <button
                  onClick={() => setStep(1)}
                  className="btn btn-brand"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem', padding: '1rem', fontSize: '0.75rem', letterSpacing: '0.15em' }}
                >
                  Proceed to Delivery <ArrowRight size={15} />
                </button>

                {/* Trust badges */}
                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginTop: '1.75rem', flexWrap: 'wrap' }}>
                  {[
                    { icon: <Shield size={16} />, text: 'Secure Payment' },
                    { icon: <Truck size={16} />, text: 'All-India Delivery' },
                    { icon: <Package size={16} />, text: 'Quality Assured' },
                  ].map(b => (
                    <div key={b.text} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                      {b.icon} {b.text}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── STEP 1: Delivery ── */}
            {step === 1 && (
              <div>
                <div style={{ background: 'white', border: '1px solid var(--border)', padding: '2rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontStyle: 'italic', color: 'var(--brand)', marginBottom: '1.5rem' }}>
                    Delivery Information
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="delivery-grid">
                    {[
                      { key: 'name',    label: 'Full Name',       span: 2 },
                      { key: 'email',   label: 'Email Address',   span: 1, type: 'email' },
                      { key: 'phone',   label: 'Phone Number',    span: 1, type: 'tel' },
                      { key: 'address', label: 'Street Address',  span: 2 },
                      { key: 'city',    label: 'City',            span: 1 },
                      { key: 'state',   label: 'State',           span: 1 },
                      { key: 'pincode', label: 'PIN Code',        span: 1 },
                    ].map(f => (
                      <div key={f.key} style={{ gridColumn: f.span === 2 ? '1 / -1' : 'auto' }}>
                        <label style={{ display: 'block', fontSize: '0.65rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '0.4rem', fontFamily: 'var(--font-caps)' }}>
                          {f.label} *
                        </label>
                        <input
                          type={f.type || 'text'}
                          value={deliveryForm[f.key]}
                          onChange={e => setDeliveryForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                          style={{ width: '100%', padding: '0.75rem 0.9rem', border: '1.5px solid var(--border-dark)', background: 'white', fontSize: '0.88rem', fontFamily: 'var(--font-sans)', outline: 'none', borderRadius: '4px', transition: 'border-color 0.2s' }}
                          onFocus={e => e.target.style.borderColor = 'var(--brand)'}
                          onBlur={e => e.target.style.borderColor = 'var(--border-dark)'}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <button onClick={() => setStep(0)} className="btn btn-outline">← Back</button>
                  <button
                    onClick={() => { if (validateDelivery()) setStep(2); }}
                    className="btn btn-brand"
                    style={{ flex: 1, justifyContent: 'center', fontSize: '0.75rem', letterSpacing: '0.15em' }}
                  >
                    Continue to Payment <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 2: Payment ── */}
            {step === 2 && (
              <div>
                <div style={{ background: 'white', border: '1px solid var(--border)', padding: '2rem', marginBottom: '1rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontStyle: 'italic', color: 'var(--brand)', marginBottom: '1.5rem' }}>
                    Payment Method
                  </h3>

                  {[
                    { id: 'razorpay', label: 'Pay Online — Card / UPI / NetBanking', icon: <CreditCard size={18} />, badge: 'RECOMMENDED' },
                    { id: 'whatsapp', label: 'Pay via WhatsApp Confirmation', icon: <span style={{ fontSize: '1.1rem' }}>💬</span> },
                  ].map(m => (
                    <label key={m.id} style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '1rem 1.25rem',
                      border: `1.5px solid ${paymentMethod === m.id ? 'var(--brand)' : 'var(--border)'}`,
                      background: paymentMethod === m.id ? 'var(--brand-pale)' : 'white',
                      marginBottom: '0.75rem', cursor: 'pointer', transition: 'all 0.25s',
                      borderRadius: '4px',
                    }}>
                      <input type="radio" name="payment" value={m.id}
                        checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)}
                        style={{ accentColor: 'var(--brand)' }} />
                      <span style={{ color: 'var(--brand)' }}>{m.icon}</span>
                      <div style={{ flex: 1 }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--charcoal)' }}>{m.label}</span>
                        {m.badge && (
                          <span style={{ marginLeft: '0.5rem', fontSize: '0.55rem', background: 'var(--brand)', color: 'white', padding: '0.15rem 0.4rem', fontFamily: 'var(--font-caps)', letterSpacing: '0.1em' }}>
                            {m.badge}
                          </span>
                        )}
                      </div>
                    </label>
                  ))}

                  {paymentMethod === 'razorpay' && (
                    <div style={{ padding: '1rem', background: 'var(--ivory-warm)', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      <Lock size={12} style={{ verticalAlign: 'middle', marginRight: '0.4rem', color: 'var(--brand)' }} />
                      Secured by Razorpay · All major cards, UPI, wallets, NetBanking supported
                    </div>
                  )}
                </div>

                <div style={{ padding: '0.85rem 1rem', background: 'var(--brand-pale)', border: '1px solid var(--border)', marginBottom: '1.5rem', fontSize: '0.72rem', color: 'var(--brand-deep)', lineHeight: 1.7, borderRadius: '4px' }}>
                  ⚠️ <strong>Store Policy:</strong> Strictly No COD · No Returns · No Cancellations. All orders are prepaid.
                </div>

                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button onClick={() => setStep(1)} className="btn btn-outline">← Back</button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isSubmitting}
                    className="btn btn-brand"
                    style={{ flex: 1, justifyContent: 'center', fontSize: '0.75rem', letterSpacing: '0.12em', opacity: isSubmitting ? 0.7 : 1 }}
                  >
                    {isSubmitting
                      ? <><Loader2 size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> Processing…</>
                      : <><Lock size={14} /> {paymentMethod === 'razorpay' ? `Pay ₹${grandTotal}` : `Confirm Order — ₹${grandTotal}`}</>
                    }
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Order Summary */}
          <div style={{ position: 'sticky', top: '140px' }}>
            <div style={{ background: 'white', border: '1px solid var(--border)', padding: '1.75rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontStyle: 'italic', color: 'var(--brand)', marginBottom: '1.25rem' }}>
                Order Summary
              </h3>

              {/* Items mini list */}
              <div style={{ marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {items.map(item => (
                  <div key={item._key || item.id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <img src={item.image} alt="" style={{ width: '44px', height: '54px', objectFit: 'cover' }} />
                      <span style={{ position: 'absolute', top: '-6px', right: '-6px', width: '18px', height: '18px', borderRadius: '50%', background: 'var(--charcoal)', color: 'white', fontSize: '0.55rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{item.qty}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '0.78rem', fontWeight: 500, color: 'var(--charcoal)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                      {item.selectedSize && <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Size: {item.selectedSize}</p>}
                    </div>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, flexShrink: 0 }}>₹{item.price * item.qty}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.1rem' }}>
                {/* Promo */}
                {!promoApplied ? (
                  <div style={{ display: 'flex', gap: 0, marginBottom: '1.1rem' }}>
                    <input
                      placeholder="Promo code" value={promoCode}
                      onChange={e => setPromoCode(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleApplyPromo()}
                      style={{ flex: 1, padding: '0.6rem 0.8rem', border: '1px solid var(--border-dark)', borderRight: 'none', fontSize: '0.8rem', outline: 'none', background: 'var(--ivory)' }}
                    />
                    <button onClick={handleApplyPromo} disabled={promoLoading} style={{
                      padding: '0.6rem 0.9rem', background: 'var(--charcoal)', color: 'white',
                      border: 'none', cursor: 'pointer', fontSize: '0.62rem', letterSpacing: '0.1em', fontFamily: 'var(--font-caps)',
                      display: 'flex', alignItems: 'center', gap: '0.35rem', opacity: promoLoading ? 0.7 : 1,
                    }}>
                      {promoLoading ? <Loader2 size={11} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Tag size={11} />}
                      Apply
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0.85rem', background: '#e8f5e9', marginBottom: '1.1rem', fontSize: '0.78rem', color: '#2e7d32' }}>
                    <span>✓ <strong>{promoCode.toUpperCase()}</strong> — {promoDiscount}% off</span>
                    <button onClick={() => { setPromoApplied(false); setPromoCode(''); }} style={{ color: '#2e7d32', fontSize: '0.68rem', background: 'none', border: 'none', cursor: 'pointer', opacity: 0.65 }}>Remove</button>
                  </div>
                )}

                {/* Totals */}
                {[
                  { label: 'Subtotal',  val: `₹${total}` },
                  ...(discount > 0 ? [{ label: `Discount (${promoDiscount}%)`, val: `−₹${discount}`, color: '#2e7d32' }] : []),
                  { label: 'Shipping',  val: shipping === 0 ? 'FREE' : `₹${shipping}`, color: shipping === 0 ? '#2e7d32' : undefined },
                ].map(row => (
                  <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{row.label}</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 500, color: row.color || 'var(--charcoal)' }}>{row.val}</span>
                  </div>
                ))}

                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.9rem 0 0', marginTop: '0.35rem', borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.82rem', letterSpacing: '0.08em' }}>TOTAL</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--brand)', fontWeight: 500 }}>₹{grandTotal}</span>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '0.75rem', textAlign: 'center' }}>
              Try code <strong>VF10</strong> for 10% off your first order
            </p>

            {!isAuthenticated && (
              <div style={{ marginTop: '1rem', padding: '0.85rem 1rem', background: 'var(--brand-pale)', border: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--brand-deep)' }}>
                <Link to="/auth/login" state={{ from: { pathname: '/bag' } }} style={{ color: 'var(--brand)', fontWeight: 600 }}>Sign in</Link> to save your order history and earn rewards.
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 860px) {
          .bag-grid { grid-template-columns: 1fr !important; }
          .delivery-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

/* ── Cart Item Row ───────────────────────────────────────── */
function CartItem({ item, onRemove, onQtyChange, isLast }) {
  return (
    <div style={{
      display: 'flex', gap: '1.25rem', padding: '1.25rem',
      borderBottom: isLast ? 'none' : '1px solid var(--border)',
      background: 'white', alignItems: 'flex-start',
      border: '1px solid var(--border)', marginBottom: '0.5rem',
      transition: 'box-shadow 0.2s',
    }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
      onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <Link to={`/product/${item.id}`}>
        <img src={item.image} alt={item.name} style={{ width: '72px', height: '90px', objectFit: 'cover', display: 'block', flexShrink: 0 }} />
      </Link>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Link to={`/product/${item.id}`}>
          <p style={{ fontWeight: 500, color: 'var(--charcoal)', fontSize: '0.9rem', marginBottom: '0.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
        </Link>
        {item.selectedSize && <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Size: {item.selectedSize}</p>}
        <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', color: 'var(--brand)', fontWeight: 500 }}>₹{item.price}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginTop: '0.75rem', border: '1px solid var(--border)', display: 'inline-flex', width: 'fit-content' }}>
          <button onClick={() => onQtyChange(item._key || item.id, item.qty - 1)} style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s', background: 'none' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--brand-pale)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Minus size={12} />
          </button>
          <span style={{ width: '36px', textAlign: 'center', fontSize: '0.85rem', fontWeight: 600, borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)', lineHeight: '32px' }}>{item.qty}</span>
          <button onClick={() => onQtyChange(item._key || item.id, item.qty + 1)} style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s', background: 'none' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--brand-pale)'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Plus size={12} />
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem', flexShrink: 0 }}>
        <button onClick={() => onRemove(item._key || item.id)} style={{ color: 'var(--text-muted)', transition: 'color 0.2s', background: 'none' }}
          onMouseEnter={e => e.currentTarget.style.color = '#e53e3e'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <X size={16} />
        </button>
        <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--charcoal)' }}>₹{item.price * item.qty}</p>
      </div>
    </div>
  );
}
