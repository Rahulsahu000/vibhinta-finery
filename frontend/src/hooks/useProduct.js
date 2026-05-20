/**
 * useProduct — Fetches a single product by ID from Supabase.
 * Falls back to local products.js if DB is unavailable.
 */
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { products as localProducts } from '../data/products';

const mapRow = (row) => ({
  id:               row.id,
  name:             row.name,
  category:         row.category,
  subcategory:      row.subcategory || '',
  price:            row.price,
  originalPrice:    row.original_price || null,
  badge:            row.badge || null,
  image:            row.image_url,
  images:           row.image_urls?.length > 0 ? row.image_urls : [row.image_url],
  sizes:            row.sizes || [],
  material:         row.material || '',
  description:      row.description || '',
  careInstructions: row.care_instructions || '',
  instaRefUrl:      row.insta_ref_url || null,
  videoUrl:         row.video_url || null,
  featured:         row.is_featured,
  new:              row.is_new,
  active:           row.is_active,
});

/**
 * @param {string} id — product ID e.g. 'k1', 'c2'
 * @returns {{ product, loading, error, relatedProducts }}
 */
export function useProduct(id) {
  const [product, setProduct]             = useState(null);
  const [relatedProducts, setRelated]     = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const fetch = async () => {
      setLoading(true);
      setError(null);

      try {
        const { data, error: sbError } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();

        if (sbError) throw sbError;
        if (!cancelled && data) {
          const mapped = mapRow(data);
          setProduct(mapped);
          fetchRelated(mapped.category, id, cancelled);
        }
      } catch (err) {
        if (!cancelled) {
          // Fallback to local
          const local = localProducts.find(p => p.id === id);
          if (local) {
            setProduct(local);
            const related = localProducts.filter(p => p.category === local.category && p.id !== id).slice(0, 4);
            setRelated(related);
          } else {
            setError(err);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const fetchRelated = async (category, currentId, isCancelled) => {
      try {
        const { data } = await supabase
          .from('products')
          .select('id, name, price, original_price, image_url, badge, is_new, category, subcategory')
          .eq('category', category)
          .neq('id', currentId)
          .eq('is_active', true)
          .limit(4);

        if (!isCancelled && data) {
          setRelated(data.map(r => ({
            id:            r.id,
            name:          r.name,
            price:         r.price,
            originalPrice: r.original_price,
            image:         r.image_url,
            badge:         r.badge,
            new:           r.is_new,
            category:      r.category,
            subcategory:   r.subcategory,
          })));
        }
      } catch {
        // silently fall back to local related
        const related = localProducts.filter(p => p.category === category && p.id !== currentId).slice(0, 4);
        if (!isCancelled) setRelated(related);
      }
    };

    fetch();
    return () => { cancelled = true; };
  }, [id]);

  return { product, relatedProducts, loading, error };
}
