-- =============================================================================
-- REFILLO — Migration 002: Row Level Security (RLS) & Atomic RPC Functions
-- =============================================================================

-- Helper functions (SECURITY DEFINER avoids recursive RLS evaluation)
create or replace function public.is_shop_member(p_shop_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.shop_members sm
    where sm.shop_id = p_shop_id
      and sm.user_id = auth.uid()
  );
$$;

create or replace function public.has_shop_role(p_shop_id uuid, p_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.shop_members sm
    where sm.shop_id = p_shop_id
      and sm.user_id = auth.uid()
      and sm.role = any(p_roles)
  );
$$;

-- Enable RLS on ALL 10 tables
alter table public.profiles enable row level security;
alter table public.shops enable row level security;
alter table public.shop_members enable row level security;
alter table public.categories enable row level security;
alter table public.suppliers enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;
alter table public.reorder_lists enable row level security;

-- -----------------------------------------------------------------------------
-- profiles policies
-- -----------------------------------------------------------------------------
create policy "profiles_select_own"
  on public.profiles for select
  using (id = auth.uid());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- -----------------------------------------------------------------------------
-- shops policies
-- -----------------------------------------------------------------------------
create policy "shops_select_member"
  on public.shops for select
  using (public.is_shop_member(id));

create policy "shops_insert_owner"
  on public.shops for insert
  with check (owner_id = auth.uid());

create policy "shops_update_admin"
  on public.shops for update
  using (public.has_shop_role(id, array['owner', 'manager']))
  with check (public.has_shop_role(id, array['owner', 'manager']));

create policy "shops_delete_owner"
  on public.shops for delete
  using (public.has_shop_role(id, array['owner']));

-- -----------------------------------------------------------------------------
-- shop_members policies
-- -----------------------------------------------------------------------------
create policy "shop_members_select_member"
  on public.shop_members for select
  using (public.is_shop_member(shop_id));

create policy "shop_members_insert_owner"
  on public.shop_members for insert
  with check (public.has_shop_role(shop_id, array['owner']));

create policy "shop_members_update_owner"
  on public.shop_members for update
  using (public.has_shop_role(shop_id, array['owner']))
  with check (public.has_shop_role(shop_id, array['owner']));

create policy "shop_members_delete_owner"
  on public.shop_members for delete
  using (public.has_shop_role(shop_id, array['owner']));

-- -----------------------------------------------------------------------------
-- categories policies
-- -----------------------------------------------------------------------------
create policy "categories_select_member"
  on public.categories for select
  using (public.is_shop_member(shop_id));

create policy "categories_write_admin"
  on public.categories for all
  using (public.has_shop_role(shop_id, array['owner', 'manager']))
  with check (public.has_shop_role(shop_id, array['owner', 'manager']));

-- -----------------------------------------------------------------------------
-- suppliers policies
-- -----------------------------------------------------------------------------
create policy "suppliers_select_member"
  on public.suppliers for select
  using (public.is_shop_member(shop_id));

create policy "suppliers_write_admin"
  on public.suppliers for all
  using (public.has_shop_role(shop_id, array['owner', 'manager']))
  with check (public.has_shop_role(shop_id, array['owner', 'manager']));

-- -----------------------------------------------------------------------------
-- products policies
-- -----------------------------------------------------------------------------
create policy "products_select_member"
  on public.products for select
  using (public.is_shop_member(shop_id));

create policy "products_write_admin"
  on public.products for all
  using (public.has_shop_role(shop_id, array['owner', 'manager']))
  with check (public.has_shop_role(shop_id, array['owner', 'manager']));

-- -----------------------------------------------------------------------------
-- sales policies (members can read & create; only owner can delete)
-- -----------------------------------------------------------------------------
create policy "sales_select_member"
  on public.sales for select
  using (public.is_shop_member(shop_id));

create policy "sales_insert_member"
  on public.sales for insert
  with check (public.is_shop_member(shop_id) and created_by = auth.uid());

create policy "sales_delete_owner"
  on public.sales for delete
  using (public.has_shop_role(shop_id, array['owner']));

-- -----------------------------------------------------------------------------
-- sale_items policies
-- -----------------------------------------------------------------------------
create policy "sale_items_select_member"
  on public.sale_items for select
  using (
    exists (
      select 1 from public.sales s
      where s.id = sale_items.sale_id
        and public.is_shop_member(s.shop_id)
    )
  );

create policy "sale_items_insert_member"
  on public.sale_items for insert
  with check (
    exists (
      select 1 from public.sales s
      where s.id = sale_items.sale_id
        and public.is_shop_member(s.shop_id)
    )
  );

-- -----------------------------------------------------------------------------
-- stock_movements policies
-- -----------------------------------------------------------------------------
create policy "stock_movements_select_member"
  on public.stock_movements for select
  using (public.is_shop_member(shop_id));

create policy "stock_movements_insert_member"
  on public.stock_movements for insert
  with check (public.is_shop_member(shop_id));

-- -----------------------------------------------------------------------------
-- reorder_lists policies
-- -----------------------------------------------------------------------------
create policy "reorder_lists_select_member"
  on public.reorder_lists for select
  using (public.is_shop_member(shop_id));

create policy "reorder_lists_write_member"
  on public.reorder_lists for all
  using (public.has_shop_role(shop_id, array['owner', 'manager']))
  with check (public.has_shop_role(shop_id, array['owner', 'manager']));

-- =============================================================================
-- ATOMIC RPC FUNCTIONS
-- =============================================================================

-- 1. Create shop and assign current user as 'owner' in one transaction
create or replace function public.create_shop_with_owner(
  p_name text,
  p_owner_name text default '',
  p_phone text default null,
  p_address text default null,
  p_language text default 'en'
)
returns public.shops
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_shop public.shops;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  if char_length(trim(coalesce(p_name, ''))) = 0 then
    raise exception 'Shop name is required';
  end if;

  if p_language not in ('en', 'hi') then
    raise exception 'Invalid language preference';
  end if;

  if char_length(trim(coalesce(p_owner_name, ''))) > 0 then
    update public.profiles
    set full_name = trim(p_owner_name),
        phone = coalesce(p_phone, phone)
    where id = v_user_id;
  end if;

  insert into public.shops (name, owner_id, address, phone, language)
  values (trim(p_name), v_user_id, nullif(trim(coalesce(p_address, '')), ''), nullif(trim(coalesce(p_phone, '')), ''), p_language)
  returning * into v_shop;

  insert into public.shop_members (shop_id, user_id, role)
  values (v_shop.id, v_user_id, 'owner');

  return v_shop;
end;
$$;

-- 2. Record multi-item sale atomically with row locks & idempotency
create or replace function public.record_sale_atomic(
  p_shop_id uuid,
  p_payment_method text,
  p_device_id text,
  p_client_tx_id text,
  p_items jsonb -- [{ "product_id": "uuid", "quantity": 2 }]
)
returns public.sales
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing public.sales;
  v_sale public.sales;
  v_item jsonb;
  v_product public.products;
  v_qty numeric(12, 3);
  v_subtotal numeric(12, 2);
  v_total numeric(12, 2) := 0;
begin
  if v_user_id is null or not public.is_shop_member(p_shop_id) then
    raise exception 'Unauthorized access to this shop';
  end if;

  -- Idempotency check: prevent duplicate transactions on retries
  if p_client_tx_id is not null and btrim(p_client_tx_id) <> '' then
    select * into v_existing
    from public.sales
    where client_tx_id = p_client_tx_id
      and shop_id = p_shop_id;
    if found then
      return v_existing;
    end if;
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must include at least one product';
  end if;

  -- First pass: lock rows, validate stock & compute total
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::numeric(12, 3);
    if v_qty is null or v_qty <= 0 then
      raise exception 'Quantity must be greater than zero';
    end if;

    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid
      and shop_id = p_shop_id
    for update;

    if not found then
      raise exception 'Product not found in this shop';
    end if;

    if v_product.quantity < v_qty then
      raise exception 'Insufficient stock for % (available: %)', v_product.name, v_product.quantity;
    end if;

    v_total := v_total + (v_product.selling_price * v_qty);
  end loop;

  insert into public.sales (shop_id, total_amount, payment_method, created_by, device_id, client_tx_id)
  values (p_shop_id, v_total, coalesce(p_payment_method, 'cash'), v_user_id, p_device_id, nullif(trim(coalesce(p_client_tx_id, '')), ''))
  returning * into v_sale;

  -- Second pass: deduct stock, insert sale_items & stock_movements
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::numeric(12, 3);

    select * into v_product
    from public.products
    where id = (v_item ->> 'product_id')::uuid
      and shop_id = p_shop_id;

    v_subtotal := v_product.selling_price * v_qty;

    insert into public.sale_items (sale_id, product_id, quantity, unit_price, subtotal)
    values (v_sale.id, v_product.id, v_qty, v_product.selling_price, v_subtotal);

    update public.products
    set quantity = quantity - v_qty
    where id = v_product.id;

    insert into public.stock_movements (
      shop_id, product_id, movement_type, quantity, previous_quantity, new_quantity, reference_id, created_by
    ) values (
      p_shop_id, v_product.id, 'sale', -v_qty, v_product.quantity, v_product.quantity - v_qty, v_sale.id, v_user_id
    );
  end loop;

  return v_sale;
end;
$$;

-- 3. Adjust stock atomically (incoming, damage, or exact correction)
create or replace function public.adjust_stock_atomic(
  p_shop_id uuid,
  p_product_id uuid,
  p_mode text, -- 'in' | 'damage' | 'correct'
  p_quantity numeric(12, 3)
)
returns public.products
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_product public.products;
  v_prev_qty numeric(12, 3);
  v_new_qty numeric(12, 3);
begin
  if v_user_id is null or not public.has_shop_role(p_shop_id, array['owner', 'manager']) then
    raise exception 'Only shop owners or managers can adjust stock';
  end if;

  if p_quantity is null or p_quantity < 0 then
    raise exception 'Quantity cannot be negative';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id
    and shop_id = p_shop_id
  for update;

  if not found then
    raise exception 'Product not found';
  end if;

  v_prev_qty := v_product.quantity;

  if p_mode = 'in' then
    v_new_qty := v_prev_qty + p_quantity;
  elsif p_mode = 'damage' then
    v_new_qty := greatest(0, v_prev_qty - p_quantity);
  elsif p_mode = 'correct' then
    v_new_qty := p_quantity;
  else
    raise exception 'Invalid adjustment mode';
  end if;

  update public.products
  set quantity = v_new_qty
  where id = v_product.id
  returning * into v_product;

  insert into public.stock_movements (
    shop_id, product_id, movement_type, quantity, previous_quantity, new_quantity, created_by
  ) values (
    p_shop_id,
    v_product.id,
    p_mode,
    v_new_qty - v_prev_qty,
    v_prev_qty,
    v_new_qty,
    v_user_id
  );

  return v_product;
end;
$$;
