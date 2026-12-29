-- =============================================================================
-- REFILLO — Migration 003: Hardened Atomic Sales Processing (Race- & Deadlock-Safe)
-- =============================================================================

-- Ensure duplicate client_tx_id cannot be inserted concurrently for the same shop
drop index if exists public.idx_sales_shop_client_tx_unique;
create unique index idx_sales_shop_client_tx_unique
  on public.sales(shop_id, client_tx_id)
  where client_tx_id is not null and btrim(client_tx_id) <> '';

-- Hardened atomic RPC:
--  1. Validates authenticated user & shop membership.
--  2. Enforces idempotency via client_tx_id (prevents duplicate transactions).
--  3. Aggregates duplicate product_ids in the same cart.
--  4. Locks product rows in deterministic ORDER BY product_id (prevents deadlocks).
--  5. Checks sufficient stock inside the lock (prevents negative stock).
--  6. Creates 1 sales row + all sale_items + deducts stock + writes stock_movements.
--  7. Entire block executes in ONE PostgreSQL transaction (rolls back on any failure).
create or replace function public.record_sale_atomic(
  p_shop_id uuid,
  p_payment_method text,
  p_device_id text,
  p_client_tx_id text,
  p_items jsonb -- [{ "product_id": "uuid", "quantity": 2 }]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_clean_tx_id text := nullif(trim(coalesce(p_client_tx_id, '')), '');
  v_method text := lower(trim(coalesce(p_payment_method, 'cash')));
  v_existing public.sales;
  v_sale public.sales;
  v_line record;
  v_product public.products;
  v_total numeric(12, 2) := 0;
  v_subtotal numeric(12, 2);
  v_items_out jsonb := '[]'::jsonb;
begin
  -- 1. Validate authenticated user
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  -- 2. Verify user belongs to the selected shop
  if not public.is_shop_member(p_shop_id) then
    raise exception 'Unauthorized access to this shop';
  end if;

  -- Validate payment method
  if v_method not in ('cash', 'upi', 'card', 'credit') then
    raise exception 'Invalid payment method: %', p_payment_method;
  end if;

  -- Validate payload shape
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must include at least one product';
  end if;

  -- 3. Idempotency check (return existing sale if retried)
  if v_clean_tx_id is not null then
    select * into v_existing
    from public.sales
    where shop_id = p_shop_id
      and client_tx_id = v_clean_tx_id;
    if found then
      return jsonb_build_object(
        'sale', to_jsonb(v_existing),
        'duplicate', true
      );
    end if;
  end if;

  -- 4. Validate positive quantities & check product existence,
  --    aggregating duplicate product_ids and locking rows in deterministic UUID order.
  for v_line in
    select
      (elem ->> 'product_id')::uuid as product_id,
      sum((elem ->> 'quantity')::numeric(12, 3)) as qty
    from jsonb_array_elements(p_items) as elem
    group by (elem ->> 'product_id')::uuid
    order by (elem ->> 'product_id')::uuid asc
  loop
    if v_line.product_id is null then
      raise exception 'Invalid product ID in sale request';
    end if;

    if v_line.qty is null or v_line.qty <= 0 then
      raise exception 'Quantity must be greater than zero';
    end if;

    -- Lock product row exclusively until transaction commits or rolls back
    select * into v_product
    from public.products
    where id = v_line.product_id
      and shop_id = p_shop_id
    for update;

    if not found then
      raise exception 'Product % not found in this shop', v_line.product_id;
    end if;

    -- 5. Verify sufficient stock (prevents negative stock)
    if v_product.quantity < v_line.qty then
      raise exception 'Insufficient stock for % (available: %, requested: %)',
        v_product.name, v_product.quantity, v_line.qty;
    end if;

    v_total := v_total + (v_product.selling_price * v_line.qty);
  end loop;

  -- 6. Insert single sales transaction row
  insert into public.sales (
    shop_id, total_amount, payment_method, created_by, device_id, client_tx_id
  ) values (
    p_shop_id, v_total, v_method, v_user_id, nullif(trim(coalesce(p_device_id, '')), ''), v_clean_tx_id
  )
  returning * into v_sale;

  -- 7, 8, 9. Insert sale_items, deduct stock, and record stock_movements (all still locked)
  for v_line in
    select
      (elem ->> 'product_id')::uuid as product_id,
      sum((elem ->> 'quantity')::numeric(12, 3)) as qty
    from jsonb_array_elements(p_items) as elem
    group by (elem ->> 'product_id')::uuid
    order by (elem ->> 'product_id')::uuid asc
  loop
    select * into v_product
    from public.products
    where id = v_line.product_id
      and shop_id = p_shop_id;

    v_subtotal := v_product.selling_price * v_line.qty;

    insert into public.sale_items (sale_id, product_id, quantity, unit_price, subtotal)
    values (v_sale.id, v_product.id, v_line.qty, v_product.selling_price, v_subtotal);

    update public.products
    set quantity = quantity - v_line.qty
    where id = v_product.id
      and quantity >= v_line.qty;

    if not found then
      raise exception 'Stock changed concurrently for %; please retry', v_product.name;
    end if;

    insert into public.stock_movements (
      shop_id, product_id, movement_type, quantity, previous_quantity, new_quantity, reference_id, created_by
    ) values (
      p_shop_id,
      v_product.id,
      'sale',
      -v_line.qty,
      v_product.quantity,
      v_product.quantity - v_line.qty,
      v_sale.id,
      v_user_id
    );

    v_items_out := v_items_out || jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'quantity', v_line.qty,
      'unit_price', v_product.selling_price,
      'subtotal', v_subtotal
    );
  end loop;

  -- 10. All operations commit atomically together
  return jsonb_build_object(
    'sale', to_jsonb(v_sale),
    'items', v_items_out,
    'duplicate', false
  );
end;
$$;

-- Restrict RPC execution strictly to authenticated users
revoke all on function public.record_sale_atomic(uuid, text, text, text, jsonb) from public;
revoke all on function public.record_sale_atomic(uuid, text, text, text, jsonb) from anon;
grant execute on function public.record_sale_atomic(uuid, text, text, text, jsonb) to authenticated;
