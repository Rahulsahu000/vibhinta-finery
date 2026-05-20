/**
 * CartContext — Vibhinta Finery
 * Guest: localStorage. Logged-in: Supabase cart_items table.
 * Merges guest cart into DB on login.
 * Safe: gracefully falls back to localStorage if auth is not ready.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getDbCart, upsertCartItem, removeCartItem, clearDbCart } from '../lib/supabase';

const CartContext = createContext();
const STORAGE_KEY = 'vf_cart';

function readLocalCart() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'); } catch { return []; }
}
function writeLocalCart(items) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
}

export const CartProvider = ({ children }) => {
  const [items, setItems]       = useState(readLocalCart);
  const [syncing, setSyncing]   = useState(false);
  const [authUser, setAuthUser]   = useState(null);

  // Load DB cart when user is set
  useEffect(() => {
    if (!authUser) return;
    (async () => {
      const { data } = await getDbCart(authUser.id);
      const mapped = (data ?? []).map(row => ({
        id: row.product_id, name: row.product_name, price: row.product_price,
        image: row.image_url, selectedSize: row.selected_size, qty: row.qty,
        _key: `${row.product_id}_${row.selected_size || ''}`,
      }));
      // Merge: DB wins for items that exist in both; guest-only items added
      const guestCart = readLocalCart();
      const merged = [...mapped];
      for (const gi of guestCart) {
        const key = `${gi.id}_${gi.selectedSize || ''}`;
        if (!merged.find(i => i._key === key)) merged.push(gi);
      }
      setItems(merged);
      // Persist merged to DB
      for (const item of guestCart) {
        await upsertCartItem(authUser.id, item).catch(() => {});
      }
      localStorage.removeItem(STORAGE_KEY);
    })();
  }, [authUser]);

  // Persist localStorage for guest users
  useEffect(() => {
    if (!authUser) writeLocalCart(items);
  }, [items, authUser]);

  // ── Actions ───────────────────────────────────────────────

  const addItem = useCallback(async (product, qty = 1) => {
    const key = `${product.id}_${product.selectedSize || ''}`;
    setItems(prev => {
      const existing = prev.find(i => i._key === key);
      if (existing) return prev.map(i => i._key === key ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { ...product, qty, _key: key }];
    });
    if (authUser) {
      setItems(prev => {
        const existing = prev.find(i => i._key === key);
        const newQty = (existing?.qty ?? 0) + qty;
        upsertCartItem(authUser.id, { ...product, qty: newQty }).catch(() => {});
        return prev;
      });
    }
  }, [authUser]);

  const removeItem = useCallback(async (key) => {
    const item = items.find(i => i._key === key || i.id === key);
    setItems(prev => prev.filter(i => i._key !== key && i.id !== key));
    if (authUser && item) {
      removeCartItem(authUser.id, item.id, item.selectedSize).catch(() => {});
    }
  }, [authUser, items]);

  const updateQty = useCallback(async (key, qty) => {
    if (qty < 1) { removeItem(key); return; }
    setItems(prev => prev.map(i => (i._key === key || i.id === key) ? { ...i, qty } : i));
    if (authUser) {
      const item = items.find(i => i._key === key || i.id === key);
      if (item) upsertCartItem(authUser.id, { ...item, qty }).catch(() => {});
    }
  }, [authUser, items, removeItem]);

  const clearCart = useCallback(async () => {
    setItems([]);
    if (authUser) {
      clearDbCart(authUser.id).catch(() => {});
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [authUser]);

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, updateQty, clearCart, total, count, syncing, setAuthUser }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
