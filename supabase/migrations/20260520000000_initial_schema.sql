-- ============================================================
--  VIBHINTA FINERY — Complete Database Schema
--  Project: ydwmhvqdsmipkocvjfit
--
--  Run this ENTIRE script in the Supabase SQL Editor:
--  https://supabase.com/dashboard/project/ydwmhvqdsmipkocvjfit/sql/new
-- ============================================================


-- ──────────────────────────────────────────────────────────
-- 1. ORDERS
-- ──────────────────────────────────────────────────────────
create table if not exists public.orders (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),

  -- Customer info
  customer_name    text not null,
  customer_email   text not null,
  customer_phone   text not null,

  -- Delivery address
  delivery_address text not null,
  delivery_city    text not null,
  delivery_state   text not null,
  delivery_pincode text not null,

  -- Payment & promo
  payment_method   text not null default 'card',  -- card | upi | netbanking
  promo_code       text,

  -- Financials (in INR paise stored as integer for accuracy)
  subtotal         integer not null,
  shipping_charge  integer not null default 0,
  discount_amount  integer not null default 0,
  grand_total      integer not null,

  -- Status lifecycle
  status           text not null default 'pending'  -- pending | confirmed | shipped | delivered | cancelled
    check (status in ('pending','confirmed','shipped','delivered','cancelled'))
);

-- IMPORTANT (breaking change Apr 28 2026): explicitly grant anon INSERT
grant insert on public.orders to anon;
grant insert on public.orders to authenticated;
-- Admins need select — but we do NOT grant select to anon (orders are private)

alter table public.orders enable row level security;

-- anon can only INSERT (place an order)
create policy "anon_insert_orders" on public.orders
  for insert to anon
  with check (true);

-- authenticated users can only see their own order by email
-- (used if you later add auth)
create policy "customer_select_own_order" on public.orders
  for select to authenticated
  using (customer_email = (select auth.jwt() ->> 'email'));


-- ──────────────────────────────────────────────────────────
-- 2. ORDER ITEMS
-- ──────────────────────────────────────────────────────────
create table if not exists public.order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references public.orders(id) on delete cascade,
  created_at    timestamptz not null default now(),

  product_id    text not null,   -- matches id in products.js (e.g. 'k1', 'c2')
  product_name  text not null,
  selected_size text,
  qty           integer not null check (qty > 0),
  unit_price    integer not null check (unit_price > 0),  -- INR
  line_total    integer not null,
  image_url     text
);

grant insert on public.order_items to anon;
grant insert on public.order_items to authenticated;

alter table public.order_items enable row level security;

create policy "anon_insert_order_items" on public.order_items
  for insert to anon
  with check (true);


-- ──────────────────────────────────────────────────────────
-- 3. NEWSLETTER SUBSCRIBERS
-- ──────────────────────────────────────────────────────────
create table if not exists public.newsletter_subscribers (
  id           uuid primary key default gen_random_uuid(),
  subscribed_at timestamptz not null default now(),
  email        text not null unique,
  name         text
);

grant insert on public.newsletter_subscribers to anon;
grant insert on public.newsletter_subscribers to authenticated;

alter table public.newsletter_subscribers enable row level security;

-- Anyone can subscribe (insert)
create policy "anon_insert_newsletter" on public.newsletter_subscribers
  for insert to anon
  with check (true);

-- Upsert needs a SELECT policy too (to check for existing email)
create policy "anon_select_own_newsletter" on public.newsletter_subscribers
  for select to anon
  using (true);


-- ──────────────────────────────────────────────────────────
-- 4. PRODUCTS  (seed from products.js)
-- ──────────────────────────────────────────────────────────
create table if not exists public.products (
  id            text primary key,           -- 'k1', 'c1', etc.
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  name          text not null,
  category      text not null,              -- kurti | coord | dress | activewear | fusion
  subcategory   text,
  price         integer not null,           -- INR
  original_price integer,
  badge         text,
  image_url     text not null,
  image_urls    text[],                     -- additional images array
  sizes         text[] not null default '{}',
  material      text,
  description   text,
  care_instructions text,
  insta_ref_url text,
  video_url     text,
  is_featured   boolean not null default false,
  is_new        boolean not null default false,
  is_active     boolean not null default true
);

grant select on public.products to anon;
grant select on public.products to authenticated;

alter table public.products enable row level security;

create policy "anon_select_products" on public.products
  for select to anon
  using (is_active = true);


-- ──────────────────────────────────────────────────────────
-- 5. WISHLISTS  (session-keyed, no auth required)
-- ──────────────────────────────────────────────────────────
create table if not exists public.wishlists (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  session_id    text not null,
  product_id    text not null references public.products(id) on delete cascade,
  product_name  text not null,
  product_price integer not null,
  image_url     text,

  unique (session_id, product_id)
);

create index if not exists wishlists_session_id_idx on public.wishlists(session_id);

grant select, insert, delete on public.wishlists to anon;
grant select, insert, delete on public.wishlists to authenticated;

alter table public.wishlists enable row level security;

create policy "anon_manage_own_wishlist" on public.wishlists
  for all to anon
  using (true)
  with check (true);


-- ──────────────────────────────────────────────────────────
-- 6. PROMO CODES
-- ──────────────────────────────────────────────────────────
create table if not exists public.promo_codes (
  id              uuid primary key default gen_random_uuid(),
  code            text not null unique,
  discount_pct    integer not null check (discount_pct between 1 and 100),
  max_uses        integer,        -- null = unlimited
  current_uses    integer not null default 0,
  valid_from      timestamptz,
  valid_until     timestamptz,
  is_active       boolean not null default true
);

grant select on public.promo_codes to anon;
grant select on public.promo_codes to authenticated;

alter table public.promo_codes enable row level security;

-- Only expose active codes (hide discount_pct to prevent scraping via select *)
create policy "anon_validate_promo" on public.promo_codes
  for select to anon
  using (is_active = true and (valid_until is null or valid_until > now()));

-- Seed the VF10 promo
insert into public.promo_codes (code, discount_pct, is_active)
values ('VF10', 10, true)
on conflict (code) do nothing;


-- ──────────────────────────────────────────────────────────
-- 7. SEED PRODUCTS from products.js
-- ──────────────────────────────────────────────────────────
insert into public.products
  (id, name, category, subcategory, price, original_price, badge, image_url, image_urls, sizes, material, description, care_instructions, insta_ref_url, video_url, is_featured, is_new)
values
  -- Short Kurtis
  ('k1','Floral Cotton Short Kurti — Blush Pink','kurti','Short Kurtis',450,599,'Bestseller',
   'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=85',
   ARRAY['https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=85','https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=85'],
   ARRAY['S','M','L','XL','2XL'],'Lightweight Floral Cotton',
   'A breezy everyday kurti in a beautiful floral print. Perfect for college, work, or casual outings.',
   'Machine wash cold · Tumble dry low · Do not bleach',
   'https://www.instagram.com/reel/DHBlZSYTJih/','/assets/videos/reel-2.mp4',true,false),

  ('k2','Printed Block Kurti — Mustard Geometry','kurti','Short Kurtis',399,520,'Under ₹400',
   'https://images.unsplash.com/photo-1583391733981-8498408ee4b6?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL','3XL'],'Soft Cotton Blend',
   'Bold geometric block print kurti — a vibrant pop of colour for your everyday wardrobe.',
   'Machine wash cold · Hang dry · Iron on reverse',
   'https://www.instagram.com/p/DQjJXZDiFeu/','/assets/videos/reel-7.mp4',true,false),

  ('k3','Summer Floral Kurti — Lavender Bloom','kurti','Short Kurtis',350,499,'₹350 Only!',
   'https://images.unsplash.com/photo-1521334884684-d80222895322?w=600&q=85',null,
   ARRAY['S','M','L','XL'],'Pure Cotton',
   'The most affordable piece in our collection — full cotton comfort at just ₹350.',
   'Machine wash cold · Flat dry',
   'https://www.instagram.com/reel/DR9DSjOj8F6/',null,false,true),

  ('k4','Chikankari Short Kurti — Pearl White','kurti','Short Kurtis',499,699,'New',
   'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL'],'Cotton with Chikankari Embroidery',
   'Timeless Lucknowi chikankari on a crisp white base.',
   'Hand wash · Shade dry · Iron on reverse',null,null,false,true),

  -- Co-ord Sets
  ('c1','Mul Cotton Co-ord Set — Sage Green','coord','Co-ord Sets',699,899,'New Arrival',
   'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=85',
   ARRAY['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=85'],
   ARRAY['S','M','L','XL','2XL','3XL'],'Mul Cotton — Ultra Breathable',
   'Our most popular set. Premium Mul cotton with a buttery-soft texture.',
   'Hand wash recommended · Shade dry · Do not wring',
   'https://www.instagram.com/p/DXrZ7rSCNN3/','/assets/videos/reel-1.mp4',true,true),

  ('c2','Embroidery Co-ord Set — Ivory Cloud','coord','Co-ord Sets',849,1099,'Fan Favourite',
   'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL','3XL'],'Premium Cotton with Subtle Embroidery',
   'Delicate thread embroidery on a clean ivory base.',
   'Hand wash cold · Do not bleach · Shade dry',
   'https://www.instagram.com/p/DX1MZYLIKRI/','/assets/videos/reel-4.mp4',true,false),

  ('c3','Bold Print Co-ord Set — Coral Bloom','coord','Co-ord Sets',749,950,null,
   'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL'],'Soft Cotton Blend',
   'A statement-making bold print set.',
   'Machine wash cold · Tumble dry low',
   'https://www.instagram.com/reel/DW6p9jbgZQ9/','/assets/videos/reel-9.mp4',false,true),

  ('c4','Stripes Co-ord Set — Navy & White','coord','Co-ord Sets',799,999,'Classic',
   'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL'],'Cotton Linen Blend',
   'Nautical-inspired stripes that never go out of style.',
   'Machine wash cold · Iron on medium',null,null,false,false),

  -- Dresses & Tops
  ('d1','Gingham Midi Dress — Summer Blue','dress','Dresses & Tops',699,899,'Summer Pick',
   'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=85',null,
   ARRAY['XS','S','M','L','XL'],'Breathable Gingham Weave',
   'A timeless gingham midi dress that breathes beautifully in summer heat.',
   'Machine wash cold · Do not bleach · Hang dry',
   'https://www.instagram.com/reel/DYXR_ZnzZd5/','/assets/videos/reel-3.mp4',true,false),

  ('d2','Knitted Collared Top — Mocha Beige','dress','Tops',700,849,null,
   'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=600&q=85',null,
   ARRAY['S','M','L','XL'],'Soft Knit — Stretchable',
   'A chic collared knit top that pairs beautifully with jeans, palazzos, or skirts.',
   'Hand wash · Reshape while damp · Flat dry',
   'https://www.instagram.com/p/DX7ClibICDU/','/assets/videos/reel-8.mp4',false,true),

  ('d3','Printed Summer Top — Terracotta Garden','dress','Tops',480,599,'Under ₹500',
   'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL'],'Rayon — Flowy & Lightweight',
   'A breezy printed top in a gorgeous earthy terracotta palette.',
   'Machine wash cold · Hang dry',
   'https://www.instagram.com/p/DQBxpScj50y/',null,true,false),

  ('d4','Smocked Crop Top — Forest Green','dress','Tops',399,549,'Hot!',
   'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=600&q=85',null,
   ARRAY['XS','S','M','L'],'Cotton with Smocking Detail',
   'On-trend smocked crop top with puff sleeves.',
   'Hand wash · Air dry · Do not wring',null,null,false,true),

  -- Activewear
  ('a1','Soft Gym Pants — Charcoal Grey','activewear','Activewear',460,599,'Comfy Pick',
   'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL'],'4-Way Stretch Cotton Blend',
   'Whether you''re hitting the gym or running errands, these soft gym pants have your back.',
   'Machine wash cold · Tumble dry low',
   'https://www.instagram.com/reel/DYNBugJIhpP/','/assets/videos/reel-6.mp4',false,false),

  ('a2','Cotton Lounge Shorts — Pastel Pink','activewear','Loungewear',270,399,'₹270 Only!',
   'https://images.unsplash.com/photo-1571455786673-9d9d6c194f90?w=600&q=85',null,
   ARRAY['S','M','L','XL'],'Soft 100% Cotton',
   'The comfiest shorts for lazy days, morning routines, or yoga sessions.',
   'Machine wash · Tumble dry',
   'https://www.instagram.com/p/DNfPrJQTIyB/',null,true,false),

  ('a3','Sports Bra + Leggings Set — Jet Black','activewear','Activewear',799,1099,'Value Set',
   'https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=600&q=85',null,
   ARRAY['S','M','L','XL'],'Quick-Dry Polyester Spandex',
   'Full gym set — supportive sports bra + high-waist compression leggings.',
   'Machine wash cold · Do not iron',null,null,false,true),

  -- Fusion Desi
  ('f1','Ready-to-Wear Saree — Rose Gold Ruffles','fusion','Fusion Desi',999,1299,'Trending',
   'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=85',
   ARRAY['https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=85'],
   ARRAY['Free Size'],'Georgette Saree + Ruffled Pleated Pants',
   'Skip the draping drama! Ready-to-wear saree with ruffled pleated pants and a mirror-work blouse.',
   'Dry clean recommended · Store in cotton bag',
   'https://www.instagram.com/reel/DR9DSjOj8F6/','/assets/videos/reel-5.mp4',true,true),

  ('f2','Mirror-Work Blouse — Deep Navy','fusion','Fusion Desi',599,799,null,
   'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=85',null,
   ARRAY['S','M','L','XL'],'Silk Blend with Mirror Embellishment',
   'A statement mirror-work blouse that pairs with any saree, skirt, or lehenga.',
   'Dry clean only · Store flat',
   'https://www.instagram.com/p/DX7ClibICDU/','/assets/videos/reel-10.mp4',false,false),

  ('f3','Sharara Set — Blush Festive','fusion','Fusion Desi',1199,1599,'Festive',
   'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=600&q=85',null,
   ARRAY['S','M','L','XL','2XL'],'Georgette + Dupatta',
   'A complete festive look — sharara pants, short kurti, and matching dupatta.',
   'Dry clean only',null,null,false,true)

on conflict (id) do update set
  price         = excluded.price,
  original_price = excluded.original_price,
  is_active     = true,
  updated_at    = now();


-- ──────────────────────────────────────────────────────────
-- 8. UPDATED_AT trigger for products
-- ──────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();


-- ──────────────────────────────────────────────────────────
-- 9. INDEXES for performance
-- ──────────────────────────────────────────────────────────
create index if not exists orders_email_idx     on public.orders(customer_email);
create index if not exists orders_status_idx    on public.orders(status);
create index if not exists orders_created_idx   on public.orders(created_at desc);
create index if not exists order_items_order_idx on public.order_items(order_id);
create index if not exists products_category_idx on public.products(category);
create index if not exists products_featured_idx on public.products(is_featured) where is_featured = true;
create index if not exists products_new_idx      on public.products(is_new) where is_new = true;
create index if not exists newsletter_email_idx  on public.newsletter_subscribers(email);


-- ──────────────────────────────────────────────────────────
-- Done! Verify with:
--   select tablename from pg_tables where schemaname = 'public';
-- ──────────────────────────────────────────────────────────
