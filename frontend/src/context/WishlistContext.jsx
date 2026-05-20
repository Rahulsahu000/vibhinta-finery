import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { syncWishlist, loadWishlist } from '../lib/supabase';

const WishlistContext = createContext();

const STORAGE_KEY    = 'vf_wishlist';
const SESSION_KEY    = 'vf_session_id';

/** Lazily create a stable anonymous session ID */
function getSessionId() {
  let sid = localStorage.getItem(SESSION_KEY);
  if (!sid) {
    sid = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, sid);
  }
  return sid;
}

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [authUser, setAuthUser] = useState(null);

  // Debounce timer ref for Supabase sync
  const syncTimer = useRef(null);

  // Load DB wishlist when user is set
  useEffect(() => {
    if (authUser) {
      (async () => {
        try {
          const sessionId = getSessionId();
          const dbList = await loadWishlist(sessionId, authUser.id);
          
          // Read guest wishlist fresh from localStorage to avoid stale closure
          let guestList = [];
          try {
            const raw = localStorage.getItem(STORAGE_KEY);
            guestList = raw ? JSON.parse(raw) : [];
          } catch {}

          // Merge: DB wins, guest-only items appended
          const merged = [...dbList];
          for (const item of guestList) {
            if (!merged.some(p => p.id === item.id)) {
              merged.push(item);
            }
          }
          setWishlist(merged);
          // Clear guest local storage after merging
          localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
          console.error('[Vibhinta] Wishlist auth loading failed:', err);
        }
      })();
    } else {
      // User logged out: reload guest wishlist from localStorage
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        setWishlist(saved ? JSON.parse(saved) : []);
      } catch {
        setWishlist([]);
      }
    }
  }, [authUser]);

  // Persist to localStorage / Supabase on every change
  useEffect(() => {
    if (!authUser) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishlist)); }
      catch {}
    }

    // Debounced Supabase sync (1.5s after last change)
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      try {
        const sessionId = getSessionId();
        syncWishlist(sessionId, wishlist, authUser?.id || null);
      } catch {}
    }, 1500);

    return () => clearTimeout(syncTimer.current);
  }, [wishlist, authUser]);

  const toggle = (product) => {
    setWishlist(prev =>
      prev.find(p => p.id === product.id)
        ? prev.filter(p => p.id !== product.id)
        : [...prev, product]
    );
  };

  const isWishlisted = (id) => wishlist.some(p => p.id === id);
  const count = wishlist.length;

  return (
    <WishlistContext.Provider value={{ wishlist, toggle, isWishlisted, count, setAuthUser }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
