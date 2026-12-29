-- =============================================================================
-- REFILLO — Migration 001: Initial PostgreSQL Schema
-- All tables use UUID primary keys, strict CHECK constraints, FKs & indexes.
-- =============================================================================

create extension if not exists "pgcrypto";

-- Helper trigger function for automatic updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles (mirrors auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone text,
  created_at timestamptz not null default now()
);

-- Auto-create profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do update
    set full_name = excluded.full_name,
        phone = coalesce(excluded.phone, public.profiles.phone);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. shops
-- -----------------------------------------------------------------------------
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  owner_id uuid not null references public.profiles(id) on delete restrict,
  address text,
  phone text,
  language text not null default 'en' check (language in ('en', 'hi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_shops_owner_id on public.shops(owner_id);

drop trigger if exists trg_shops_updated_at on public.shops;
create trigger trg_shops_updated_at
  before update on public.shops
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. shop_members (role-based access per shop)
-- -----------------------------------------------------------------------------
create table if not exists public.shop_members (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'staff' check (role in ('owner', 'manager', 'staff')),
  created_at timestamptz not null default now(),
  unique (shop_id, user_id)
);

create index if not exists idx_shop_members_user_id on public.shop_members(user_id);
create index if not exists idx_shop_members_shop_id on public.shop_members(shop_id);

-- -----------------------------------------------------------------------------
-- 4. categories
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  created_at timestamptz not null default now(),
  unique (shop_id, name)
);

create index if not exists idx_categories_shop_id on public.categories(shop_id);

-- -----------------------------------------------------------------------------
-- 5. suppliers
-- -----------------------------------------------------------------------------
create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null check (char_length(trim(name)) > 0),
  phone text,
  address text,
  created_at timestamptz not null default now()
);

create index if not exists idx_suppliers_shop_id on public.suppliers(shop_id);

-- -----------------------------------------------------------------------------
-- 6. products
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null check (char_length(trim(name)) > 0),
  barcode text,
  purchase_price numeric(12, 2) check (purchase_price is null or purchase_price >= 0),
  selling_price numeric(12, 2) not null check (selling_price >= 0),
  quantity numeric(12, 3) not null default 0 check (quantity >= 0),
  minimum_stock numeric(12, 3) not null default 0 check (minimum_stock >= 0),
  unit text not null default 'piece' check (char_length(trim(unit)) > 0),
  expiry_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_shop_id on public.products(shop_id);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_expiry_date on public.products(shop_id, expiry_date) where expiry_date is not null;
create unique index if not exists idx_products_shop_barcode_unique
  on public.products(shop_id, barcode)
  where barcode is not null and btrim(barcode) <> '';

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. sales
-- -----------------------------------------------------------------------------
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  payment_method text not null default 'cash' check (payment_method in ('cash', 'upi', 'card', 'credit')),
  created_at timestamptz not null default now(),
  created_by uuid not null references public.profiles(id) on delete restrict,
  device_id text,
  -- Optional client-generated idempotency key to prevent duplicate transactions
  client_tx_id text unique
);

create index if not exists idx_sales_shop_created_at on public.sales(shop_id, created_at desc);

-- -----------------------------------------------------------------------------
-- 8. sale_items
-- -----------------------------------------------------------------------------
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity numeric(12, 3) not null check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  subtotal numeric(12, 2) not null check (subtotal >= 0)
);

create index if not exists idx_sale_items_sale_id on public.sale_items(sale_id);
create index if not exists idx_sale_items_product_id on public.sale_items(product_id);

-- -----------------------------------------------------------------------------
-- 9. stock_movements
-- -----------------------------------------------------------------------------
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  movement_type text not null check (movement_type in ('opening', 'in', 'sale', 'damage', 'correct')),
  quantity numeric(12, 3) not null,
  previous_quantity numeric(12, 3) not null check (previous_quantity >= 0),
  new_quantity numeric(12, 3) not null check (new_quantity >= 0),
  reference_id uuid,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id) on delete set null
);

create index if not exists idx_stock_movements_shop_created on public.stock_movements(shop_id, created_at desc);
create index if not exists idx_stock_movements_product_id on public.stock_movements(product_id);

-- -----------------------------------------------------------------------------
-- 10. reorder_lists
-- -----------------------------------------------------------------------------
create table if not exists public.reorder_lists (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'sent', 'completed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reorder_lists_shop_created on public.reorder_lists(shop_id, created_at desc);
