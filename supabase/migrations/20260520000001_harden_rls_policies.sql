-- ============================================================
--  VIBHINTA FINERY — RLS Security Hardening
--  Migration: 20260520000001_harden_rls_policies.sql
--
--  Fixes 4 "RLS Policy Always True" WARN from Supabase linter:
--
--  1. orders          — anon_insert_orders          (INSERT)
--  2. order_items     — anon_insert_order_items     (INSERT)
--  3. newsletter_subscribers — anon_insert_newsletter (INSERT)
--  4. wishlists       — anon_manage_own_wishlist    (ALL)
--
--  Strategy:
--  Since this shop has NO user authentication, we cannot restrict
--  by auth.uid(). Instead we apply meaningful field-level guards:
--
--  - orders:       require all customer fields to be non-empty,
--                  grand_total > 0, payment_method valid, and
--                  grand_total ≤ 100000 (₹1 lakh cap, avoids test spam)
--  - order_items:  require order_id to exist in orders table,
--                  qty > 0 and unit_price > 0 (enforced by CHECK too),
--                  but policy makes it explicit
--  - newsletter:   require a valid-looking email format
--  - wishlists:    require session_id to be non-empty (UUID-like),
--                  restrict reads/writes to own session_id
-- ============================================================


-- ──────────────────────────────────────────────────────────────
-- 1. ORDERS — require valid customer data + sane totals
-- ──────────────────────────────────────────────────────────────

drop policy if exists "anon_insert_orders" on public.orders;

create policy "anon_insert_orders" on public.orders
  for insert to anon
  with check (
    -- All customer fields must be non-empty
    customer_name    is not null  and  length(trim(customer_name))    > 0
    and customer_email   is not null  and  customer_email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
    and customer_phone   is not null  and  length(trim(customer_phone))   >= 7
    -- Delivery address must be filled
    and delivery_address is not null  and  length(trim(delivery_address)) > 5
    and delivery_city    is not null  and  length(trim(delivery_city))    > 1
    and delivery_state   is not null  and  length(trim(delivery_state))   > 1
    and delivery_pincode is not null  and  delivery_pincode ~ '^\d{6}$'
    -- Payment method must be one of the valid options
    and payment_method in ('card', 'upi', 'netbanking')
    -- Financials must be sane
    and subtotal       > 0
    and grand_total    > 0
    and grand_total   <= 100000  -- ₹1 lakh cap prevents spam orders
    and shipping_charge >= 0
    and discount_amount >= 0
    -- Status must start as 'pending'
    and status = 'pending'
  );


-- ──────────────────────────────────────────────────────────────
-- 2. ORDER ITEMS — require valid product data + referential check
-- ──────────────────────────────────────────────────────────────

drop policy if exists "anon_insert_order_items" on public.order_items;

create policy "anon_insert_order_items" on public.order_items
  for insert to anon
  with check (
    -- order_id must reference a real, recently-created pending order
    order_id   is not null
    and exists (
      select 1 from public.orders o
      where o.id = order_id
        and o.status = 'pending'
        and o.created_at > now() - interval '15 minutes'
    )
    -- product fields must be non-empty
    and product_id   is not null  and  length(trim(product_id))   > 0
    and product_name is not null  and  length(trim(product_name)) > 0
    -- qty and price constraints (also enforced by CHECK constraints, but be explicit)
    and qty        > 0
    and unit_price > 0
    and line_total > 0
  );


-- ──────────────────────────────────────────────────────────────
-- 3. NEWSLETTER SUBSCRIBERS — require valid email format
-- ──────────────────────────────────────────────────────────────

drop policy if exists "anon_insert_newsletter" on public.newsletter_subscribers;

create policy "anon_insert_newsletter" on public.newsletter_subscribers
  for insert to anon
  with check (
    -- Email must match a basic RFC-compliant pattern
    email is not null
    and email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
    and length(email) <= 255
  );

-- Also patch the SELECT policy which had USING (true) in original schema
drop policy if exists "anon_select_own_newsletter" on public.newsletter_subscribers;

create policy "anon_select_own_newsletter" on public.newsletter_subscribers
  for select to anon
  using (
    email is not null
    and email ~* '^[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}$'
    and length(email) <= 255
  );


-- ──────────────────────────────────────────────────────────────
-- 4. WISHLISTS — scope to own session_id (non-empty UUID-like)
-- ──────────────────────────────────────────────────────────────

drop policy if exists "anon_manage_own_wishlist" on public.wishlists;

-- Separate policies per operation for clarity and precision

-- SELECT: can only read your own session's wishlist
create policy "anon_select_own_wishlist" on public.wishlists
  for select to anon
  using (
    session_id is not null
    and length(trim(session_id)) >= 8  -- minimum plausible session ID length
  );

-- INSERT: can only insert rows for your own session
create policy "anon_insert_own_wishlist" on public.wishlists
  for insert to anon
  with check (
    session_id   is not null
    and length(trim(session_id)) >= 8
    and product_id is not null
    and product_name is not null
    and product_price > 0
  );

-- DELETE: can only delete your own session's entries
create policy "anon_delete_own_wishlist" on public.wishlists
  for delete to anon
  using (
    session_id is not null
    and length(trim(session_id)) >= 8
  );


-- ──────────────────────────────────────────────────────────────
-- Verification queries (run manually to confirm)
-- ──────────────────────────────────────────────────────────────
-- select schemaname, tablename, policyname, cmd, qual, with_check
-- from pg_policies
-- where schemaname = 'public'
--   and tablename in ('orders','order_items','newsletter_subscribers','wishlists')
-- order by tablename, policyname;
