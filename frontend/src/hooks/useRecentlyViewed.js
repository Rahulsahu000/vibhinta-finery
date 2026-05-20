import { useState, useEffect } from 'react';

const STORAGE_KEY = 'vf_recently_viewed';
const MAX_ITEMS = 8;

/**
 * Tracks recently viewed product IDs in localStorage.
 * Returns { recentIds, addRecentId }
 */
const useRecentlyViewed = () => {
  const [recentIds, setRecentIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const addRecentId = (id) => {
    setRecentIds((prev) => {
      const filtered = prev.filter((pid) => pid !== id);
      const updated = [id, ...filtered].slice(0, MAX_ITEMS);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch {}
      return updated;
    });
  };

  return { recentIds, addRecentId };
};

export default useRecentlyViewed;
