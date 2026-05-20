-- ============================================================
--  VIBHINTA FINERY — Admin Role & RLS
--  Migration: 20260520000003_admin_role.sql
--
--  Run in Supabase SQL Editor:
--  https://supabase.com/dashboard/project/ydwmhvqdsmipkocvjfit/sql/new
--
--  After applying, make yourself admin:
--  UPDATE profiles SET is_admin = true
--    WHERE id = (SELECT id FROM auth.users WHERE email = 'your@email.com');
-- ============================================================

-- 1. Add is_admin flag to profiles
alter table public.profiles
  add column if not exists is_admin boolean not null default false;

comment on column public.profiles.is_admin is 'Grants full admin panel access';

-- 2. Helper function: check if current user is admin
create or replace function public.is_admin()
returns boolean language sql security definer stable
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;

grant execute on function public.is_admin() to authenticated;

-- ──────────────────────────────────────────────────────────
-- ADMIN RLS POLICIES
-- ──────────────────────────────────────────────────────────

-- PRODUCTS: admin full access (anon still gets read-only active products)
create policy "admin_all_products" on public.products
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ORDERS: admin can see ALL orders
create policy "admin_select_all_orders" on public.orders
  for select to authenticated
  using (public.is_admin());

-- ORDERS: admin can update order status
create policy "admin_update_orders" on public.orders
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ORDER ITEMS: admin can see all
create policy "admin_select_all_order_items" on public.order_items
  for select to authenticated
  using (public.is_admin());

-- PROMO CODES: admin full access
create policy "admin_all_promos" on public.promo_codes
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- PROFILES: admin can see all profiles
create policy "admin_select_all_profiles" on public.profiles
  for select to authenticated
  using (public.is_admin());

-- NEWSLETTER: admin can see all subscribers
alter table public.newsletter_subscribers enable row level security;

create policy "admin_select_newsletter" on public.newsletter_subscribers
  for select to authenticated
  using (public.is_admin());

-- WISHLISTS: admin can see all
create policy "admin_select_all_wishlists" on public.wishlists
  for select to authenticated
  using (public.is_admin());

-- CART ITEMS: admin can see all
create policy "admin_select_all_cart_items" on public.cart_items
  for select to authenticated
  using (public.is_admin());

-- ──────────────────────────────────────────────────────────
-- GRANT additional permissions to authenticated role
-- ──────────────────────────────────────────────────────────
grant select on public.newsletter_subscribers to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, update on public.orders to authenticated;
grant select on public.order_items to authenticated;
grant select, insert, update, delete on public.promo_codes to authenticated;
grant select on public.profiles to authenticated;
grant select on public.wishlists to authenticated;
grant select on public.cart_items to authenticated;

-- ──────────────────────────────────────────────────────────
-- REALTIME: enable for admin subscriptions
-- ──────────────────────────────────────────────────────────
-- Run these in the Supabase Dashboard → Database → Replication
-- Or enable via SQL:
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.products;
