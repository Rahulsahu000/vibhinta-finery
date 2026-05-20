-- ============================================================
--  VIBHINTA FINERY — Auth Schema
--  Migration: 20260520000002_auth_schema.sql
--
--  1. profiles   — auto-created from auth.users on signup
--  2. cart_items — persisted cart for logged-in users
--  3. orders.user_id column for order history
-- ============================================================


-- ──────────────────────────────────────────────────────────────
-- 1. PROFILES — mirrors auth.users, auto-created via trigger
-- ──────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  name         text,
  phone        text,
  avatar_url   text
);

comment on table public.profiles is 'User profile data mirroring auth.users';

alter table public.profiles enable row level security;

-- Profiles: users can only see/update their own
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- Trigger: auto-create profile row on new user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do update set
    name       = coalesce(excluded.name, profiles.name),
    avatar_url = coalesce(excluded.avatar_url, profiles.avatar_url),
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Revoke execute from public to prevent arbitrary execution
revoke execute on function public.handle_new_user() from public;

-- Grant access
grant select, update on public.profiles to authenticated;
grant insert on public.profiles to authenticated;


-- ──────────────────────────────────────────────────────────────
-- 2. CART ITEMS — persisted cart for authenticated users
-- ──────────────────────────────────────────────────────────────

create table if not exists public.cart_items (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  product_id    text not null,
  product_name  text not null,
  product_price integer not null check (product_price > 0),
  image_url     text,
  selected_size text,
  qty           integer not null default 1 check (qty > 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, product_id, selected_size)
);

create index if not exists cart_items_user_id_idx on public.cart_items(user_id);

alter table public.cart_items enable row level security;

create policy "cart_select_own"  on public.cart_items for select  using  (auth.uid() = user_id);
create policy "cart_insert_own"  on public.cart_items for insert  with check (auth.uid() = user_id and qty > 0 and product_price > 0);
create policy "cart_update_own"  on public.cart_items for update  using  (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cart_delete_own"  on public.cart_items for delete  using  (auth.uid() = user_id);

grant select, insert, update, delete on public.cart_items to authenticated;


-- ──────────────────────────────────────────────────────────────
-- 3. ORDERS — add user_id column for order history
-- ──────────────────────────────────────────────────────────────

alter table public.orders
  add column if not exists user_id uuid references auth.users(id) on delete set null;

create index if not exists orders_user_id_idx on public.orders(user_id);

-- Authenticated users can see their own orders
create policy "user_select_own_orders" on public.orders
  for select to authenticated
  using (user_id = auth.uid());

-- Grant SELECT to authenticated on orders
grant select on public.orders to authenticated;
grant select on public.order_items to authenticated;


-- ──────────────────────────────────────────────────────────────
-- 4. ORDER ITEMS — authenticated users can view items for their orders
-- ──────────────────────────────────────────────────────────────

create policy "user_select_own_order_items" on public.order_items
  for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.user_id = auth.uid()
    )
  );


-- ──────────────────────────────────────────────────────────────
-- 5. WISHLISTS — add user_id for authenticated wishlist sync
-- ──────────────────────────────────────────────────────────────

alter table public.wishlists
  add column if not exists user_id uuid references auth.users(id) on delete cascade;

create index if not exists wishlists_user_id_idx on public.wishlists(user_id);

-- Authenticated users: select/insert/delete by user_id
create policy "auth_select_own_wishlist" on public.wishlists
  for select to authenticated
  using (user_id = auth.uid());

create policy "auth_insert_own_wishlist" on public.wishlists
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and product_id is not null
    and product_name is not null
    and product_price > 0
  );

create policy "auth_delete_own_wishlist" on public.wishlists
  for delete to authenticated
  using (user_id = auth.uid());

grant select, insert, delete on public.wishlists to authenticated;
