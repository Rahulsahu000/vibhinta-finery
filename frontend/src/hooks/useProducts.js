/**
 * useProducts — Live Supabase product queries
 * Fetches products from the DB with filtering, sorting, and optional real-time updates.
 * Falls back to local products.js data if Supabase is unavailable.
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { products as localProducts } from '../data/products';

const mapRow = (row) => ({
  id:            row.id,
  name:          row.name,
  category:      row.category,
  subcategory:   row.subcategory || '',
  price:         row.price,
  originalPrice: row.original_price || null,
  badge:         row.badge || null,
  image:         row.image_url,
  images:        row.image_urls || [row.image_url],
  sizes:         row.sizes || [],
  material:      row.material || '',
  description:   row.description || '',
  careInstructions: row.care_instructions || '',
  instaRefUrl:   row.insta_ref_url || null,
  videoUrl:      row.video_url || null,
  featured:      row.is_featured,
  new:           row.is_new,
  active:        row.is_active,
});

/**
 * @param {Object} opts
 * @param {string}  [opts.category]   — filter by category slug
 * @param {string}  [opts.sort]       — 'featured' | 'new' | 'price-asc' | 'price-desc'
 * @param {boolean} [opts.realtime]   — subscribe to live updates (default false)
 */
export function useProducts({ category = null, sort = 'featured', realtime = false } = {}) {
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true);

      if (category && category !== 'all') {
        query = query.eq('category', category);
      }

      // Apply DB-level ordering where possible
      if (sort === 'price-asc')  query = query.order('price', { ascending: true });
      if (sort === 'price-desc') query = query.order('price', { ascending: false });
      if (sort === 'new')        query = query.order('is_new', { ascending: false }).order('created_at', { ascending: false });
      if (sort === 'featured')   query = query.order('is_featured', { ascending: false });

      const { data, error: sbError } = await query;

      if (sbError) throw sbError;

      if (data && data.length > 0) {
        setProducts(data.map(mapRow));
        setUsingFallback(false);
      } else {
        // Empty result — use local fallback
        useFallback(category, sort);
      }
    } catch (err) {
      console.warn('[Vibhinta] Supabase unavailable, using local products:', err.message);
      useFallback(category, sort);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [category, sort]);

  const useFallback = (cat, srt) => {
    let arr = cat && cat !== 'all'
      ? localProducts.filter(p => p.category === cat)
      : localProducts;
    if (srt === 'price-asc')  arr = [...arr].sort((a, b) => a.price - b.price);
    if (srt === 'price-desc') arr = [...arr].sort((a, b) => b.price - a.price);
    if (srt === 'new')        arr = arr.filter(p => p.new).concat(arr.filter(p => !p.new));
    if (srt === 'featured')   arr = [...arr].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    setProducts(arr);
    setUsingFallback(true);
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Real-time subscription
  useEffect(() => {
    if (!realtime) return;
    const channel = supabase
      .channel('products-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        fetchProducts();
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [realtime, fetchProducts]);

  return { products, loading, error, usingFallback, refetch: fetchProducts };
}
