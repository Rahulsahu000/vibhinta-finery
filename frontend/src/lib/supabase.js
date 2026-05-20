/**
 * Supabase client — Vibhinta Finery
 * Project: ydwmhvqdsmipkocvjfit
 */
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL     = import.meta.env.VITE_SUPABASE_URL     ?? 'https://ydwmhvqdsmipkocvjfit.supabase.co';
const SUPABASE_ANON    = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
const SITE_URL         = import.meta.env.VITE_SITE_URL          ?? window.location.origin;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    autoRefreshToken:  true,
    persistSession:    true,
    detectSessionInUrl: true,
    flowType:          'pkce',
    redirectTo:        `${SITE_URL}/auth/callback`,
  },
});

// ─────────────────────────────────────────────────────────────
// AUTH HELPERS
// ─────────────────────────────────────────────────────────────

export async function signUp({ email, password, name }) {
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: { data: { full_name: name } },
  });
  return { data, error };
}

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
}

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo:   `${SITE_URL}/auth/callback`,
      queryParams:  { access_type: 'offline', prompt: 'consent' },
    },
  });
  return { data, error };
}

export async function signOut() {
  return supabase.auth.signOut();
}

export async function resetPassword(email) {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${SITE_URL}/auth/reset`,
  });
  return { data, error };
}

export async function updatePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({ password: newPassword });
  return { data, error };
}

export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  return { data, error };
}

export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  return { data, error };
}

// ─────────────────────────────────────────────────────────────
// PROMO CODES
// ─────────────────────────────────────────────────────────────

export async function validatePromoCode(code) {
  if (!code) return { valid: false, discountPct: 0, error: 'No code entered.' };
  const { data, error } = await supabase
    .from('promo_codes')
    .select('code, discount_pct, max_uses, current_uses')
    .eq('code', code.toUpperCase().trim())
    .eq('is_active', true)
    .single();
  if (error || !data) return { valid: false, discountPct: 0, error: 'Invalid or expired promo code.' };
  if (data.max_uses !== null && data.current_uses >= data.max_uses)
    return { valid: false, discountPct: 0, error: 'This promo code has expired.' };
  return { valid: true, discountPct: data.discount_pct, error: null };
}

// ─────────────────────────────────────────────────────────────
// ORDERS
// ─────────────────────────────────────────────────────────────

export async function saveOrder({ deliveryForm, items, total, shipping, discount, grandTotal, paymentMethod, promoCode, userId = null, razorpayOrderId = null, razorpayPaymentId = null }) {
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id:          userId,
      customer_name:    deliveryForm.name,
      customer_email:   deliveryForm.email,
      customer_phone:   deliveryForm.phone,
      delivery_address: deliveryForm.address,
      delivery_city:    deliveryForm.city,
      delivery_state:   deliveryForm.state,
      delivery_pincode: deliveryForm.pincode,
      payment_method:   paymentMethod,
      promo_code:       promoCode || null,
      subtotal:         total,
      shipping_charge:  shipping,
      discount_amount:  discount,
      grand_total:      grandTotal,
      status:           'pending',
    })
    .select('id')
    .single();

  if (orderError) return { orderId: null, error: orderError };

  const lineItems = items.map(item => ({
    order_id:      order.id,
    product_id:    item.id,
    product_name:  item.name,
    selected_size: item.selectedSize || null,
    qty:           item.qty,
    unit_price:    item.price,
    line_total:    item.price * item.qty,
    image_url:     item.image,
  }));

  const { error: itemsError } = await supabase.from('order_items').insert(lineItems);
  if (itemsError) return { orderId: order.id, error: itemsError };
  return { orderId: order.id, error: null };
}

export async function getUserOrders(userId) {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      id, created_at, status, grand_total, subtotal,
      shipping_charge, discount_amount, payment_method, promo_code,
      customer_name, delivery_city, delivery_state,
      order_items (id, product_name, product_id, qty, unit_price, line_total, image_url, selected_size)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

// ─────────────────────────────────────────────────────────────
// CART (DB persistence for authenticated users)
// ─────────────────────────────────────────────────────────────

export async function getDbCart(userId) {
  const { data, error } = await supabase
    .from('cart_items')
    .select('*')
    .eq('user_id', userId);
  return { data: data ?? [], error };
}

export async function upsertCartItem(userId, item) {
  const { data, error } = await supabase
    .from('cart_items')
    .upsert({
      user_id:       userId,
      product_id:    item.id,
      product_name:  item.name,
      product_price: item.price,
      image_url:     item.image,
      selected_size: item.selectedSize || null,
      qty:           item.qty,
      updated_at:    new Date().toISOString(),
    }, { onConflict: 'user_id,product_id,selected_size' })
    .select();
  return { data, error };
}

export async function removeCartItem(userId, productId, selectedSize = null) {
  let query = supabase.from('cart_items').delete().eq('user_id', userId).eq('product_id', productId);
  if (selectedSize) query = query.eq('selected_size', selectedSize);
  else query = query.is('selected_size', null);
  return query;
}

export async function clearDbCart(userId) {
  return supabase.from('cart_items').delete().eq('user_id', userId);
}

// ─────────────────────────────────────────────────────────────
// NEWSLETTER
// ─────────────────────────────────────────────────────────────

export async function subscribeNewsletter(email, name = '') {
  const { error } = await supabase
    .from('newsletter_subscribers')
    .upsert(
      { email: email.toLowerCase().trim(), name: name.trim() || null },
      { onConflict: 'email', ignoreDuplicates: true }
    );
  if (error) console.error('[Vibhinta] Newsletter subscribe failed:', error);
  return { error };
}

// ─────────────────────────────────────────────────────────────
// WISHLIST
// ─────────────────────────────────────────────────────────────

export async function syncWishlist(sessionId, products, userId = null) {
  if (!sessionId && !userId) return;
  const filter = userId
    ? supabase.from('wishlists').delete().eq('user_id', userId)
    : supabase.from('wishlists').delete().eq('session_id', sessionId);
  await filter;
  if (products.length === 0) return;
  const rows = products.map(p => ({
    session_id:    userId || sessionId,
    user_id:       userId || null,
    product_id:    p.id,
    product_name:  p.name,
    product_price: p.price,
    image_url:     p.image,
  }));
  const { error } = await supabase.from('wishlists').insert(rows);
  if (error) console.error('[Vibhinta] Wishlist sync failed:', error);
}

export async function loadWishlist(sessionId, userId = null) {
  let query = supabase.from('wishlists').select('product_id, product_name, product_price, image_url');
  if (userId)    query = query.eq('user_id', userId);
  else           query = query.eq('session_id', sessionId);
  const { data, error } = await query;
  if (error) { console.error('[Vibhinta] Wishlist load failed:', error); return []; }
  return (data ?? []).map(row => ({
    id: row.product_id, name: row.product_name,
    price: row.product_price, image: row.image_url,
  }));
}

// ─────────────────────────────────────────────────────────────
// ADMIN HELPERS
// All require is_admin = true on the caller's profile row.
// ─────────────────────────────────────────────────────────────

/** Aggregate stats for the dashboard */
export async function getAdminStats() {
  const [ordersRes, productsRes, profilesRes, newsletterRes] = await Promise.all([
    supabase.from('orders').select('id, grand_total, created_at, status'),
    supabase.from('products').select('id, is_active'),
    supabase.from('profiles').select('id, created_at'),
    supabase.from('newsletter_subscribers').select('id, subscribed_at'),
  ]);

  const orders   = ordersRes.data   ?? [];
  const products = productsRes.data ?? [];
  const profiles = profilesRes.data ?? [];
  const subs     = newsletterRes.data ?? [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter(o => new Date(o.created_at) >= today);

  const totalRevenue   = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.grand_total, 0);
  const todayRevenue   = todayOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.grand_total, 0);

  // Last 30 days revenue by day
  const revenueByDay = {};
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0,0,0,0);
    const key = d.toISOString().slice(0, 10);
    revenueByDay[key] = 0;
  }
  orders.filter(o => o.status !== 'cancelled').forEach(o => {
    const key = o.created_at.slice(0, 10);
    if (key in revenueByDay) revenueByDay[key] += o.grand_total;
  });

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1; return acc;
  }, {});

  return {
    totalRevenue, todayRevenue,
    totalOrders: orders.length,
    todayOrders: todayOrders.length,
    activeProducts: products.filter(p => p.is_active).length,
    totalProducts: products.length,
    totalCustomers: profiles.length,
    totalSubscribers: subs.length,
    revenueByDay,
    statusCounts,
    errors: [ordersRes.error, productsRes.error, profilesRes.error, newsletterRes.error].filter(Boolean),
  };
}

/** Fetch all orders (admin) with pagination */
export async function adminGetOrders({ page = 0, limit = 25, status = null, search = '' } = {}) {
  let query = supabase
    .from('orders')
    .select(`
      id, created_at, status, grand_total, subtotal, shipping_charge, discount_amount,
      payment_method, promo_code, customer_name, customer_email, customer_phone,
      delivery_address, delivery_city, delivery_state, delivery_pincode, user_id,
      order_items (id, product_name, product_id, qty, unit_price, line_total, image_url, selected_size)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(page * limit, (page + 1) * limit - 1);

  if (status) query = query.eq('status', status);
  if (search) query = query.or(`customer_name.ilike.%${search}%,customer_email.ilike.%${search}%`);

  const { data, error, count } = await query;
  return { data: data ?? [], error, count: count ?? 0 };
}

/** Update order status */
export async function adminUpdateOrderStatus(orderId, status) {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select('id, status')
    .single();
  return { data, error };
}

/** Fetch ALL products (including inactive) for admin */
export async function adminGetProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

/** Insert or update a product */
export async function adminUpsertProduct(product) {
  const row = {
    id:               product.id,
    name:             product.name,
    category:         product.category,
    subcategory:      product.subcategory || null,
    price:            Number(product.price),
    original_price:   product.originalPrice ? Number(product.originalPrice) : null,
    badge:            product.badge || null,
    image_url:        product.image,
    image_urls:       product.images?.length ? product.images : null,
    sizes:            product.sizes || [],
    material:         product.material || null,
    description:      product.description || null,
    care_instructions: product.careInstructions || null,
    insta_ref_url:    product.instaRefUrl || null,
    video_url:        product.videoUrl || null,
    is_featured:      !!product.featured,
    is_new:           !!product.isNew,
    is_active:        product.isActive !== false,
    updated_at:       new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('products')
    .upsert(row, { onConflict: 'id' })
    .select()
    .single();
  return { data, error };
}

/** Delete a product */
export async function adminDeleteProduct(id) {
  const { error } = await supabase.from('products').delete().eq('id', id);
  return { error };
}

/** Fetch all customers (profiles + order stats) */
export async function adminGetCustomers() {
  const [profilesRes, ordersRes] = await Promise.all([
    supabase.from('profiles').select('id, name, phone, avatar_url, created_at, is_admin'),
    supabase.from('orders').select('user_id, grand_total, status'),
  ]);

  const profiles = profilesRes.data ?? [];
  const orders   = ordersRes.data ?? [];

  // Attach order stats to each profile
  const result = profiles.map(p => {
    const myOrders = orders.filter(o => o.user_id === p.id);
    const totalSpend = myOrders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.grand_total, 0);
    return { ...p, orderCount: myOrders.length, totalSpend };
  });

  return { data: result, error: profilesRes.error };
}

/** Get customer email from auth.users (needs service role — use profile join instead) */
export async function adminGetCustomerEmail(userId) {
  // We can't query auth.users directly from client. Return placeholder.
  return null;
}

/** Fetch all promo codes */
export async function adminGetPromos() {
  const { data, error } = await supabase
    .from('promo_codes')
    .select('*')
    .order('created_at', { ascending: false });
  return { data: data ?? [], error };
}

/** Upsert a promo code */
export async function adminUpsertPromo(promo) {
  const row = {
    code:         promo.code.toUpperCase().trim(),
    discount_pct: Number(promo.discount_pct),
    max_uses:     promo.max_uses ? Number(promo.max_uses) : null,
    valid_from:   promo.valid_from || null,
    valid_until:  promo.valid_until || null,
    is_active:    promo.is_active !== false,
  };

  if (promo.id) {
    const { data, error } = await supabase.from('promo_codes').update(row).eq('id', promo.id).select().single();
    return { data, error };
  }
  const { data, error } = await supabase.from('promo_codes').insert(row).select().single();
  return { data, error };
}

/** Delete a promo code */
export async function adminDeletePromo(id) {
  const { error } = await supabase.from('promo_codes').delete().eq('id', id);
  return { error };
}

/** Get all newsletter subscribers */
export async function adminGetNewsletterSubscribers() {
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false });
  return { data: data ?? [], error };
}
