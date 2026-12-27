-- Cash-only ordering.
--
-- Orders are saved immediately and appear in the staff dashboard for
-- preparation. Customers pay cash on delivery or when picking up from the
-- branch. There is no online payment method, transfer review, or payment
-- tracking.

-- 1. Remove the legacy mock payment path and any earlier manual-transfer draft.
drop function if exists public.confirm_mock_payment(uuid, text);
drop table if exists public.payments cascade;

drop function if exists public.submit_manual_payment(uuid, text, text, text);
drop function if exists public.admin_review_manual_payment(
  uuid, uuid, text, text
);
drop function if exists public.admin_update_order_status(uuid, text);
drop table if exists public.manual_payment_submissions cascade;

alter table public.orders
  drop column if exists payment_method,
  drop column if exists payment_review_note,
  drop column if exists payment_status;

-- 2. Admins update order status directly through the RLS-protected table.
drop policy if exists orders_update_admin on public.orders;
create policy orders_update_admin
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, update on public.orders to authenticated;

-- 3. Re-define order placement without any payment fields.
create or replace function public.place_order(
  p_items jsonb,
  p_customer_name text,
  p_phone text,
  p_address text,
  p_notes text,
  p_order_type text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_item jsonb;
  v_product_id uuid;
  v_product_name text;
  v_base_price integer;
  v_variant_count integer;
  v_variant_slug text;
  v_variant_name text;
  v_variant_price integer;
  v_unit_price integer;
  v_quantity integer;
  v_line_total integer;
  v_subtotal integer := 0;
  v_delivery_fee integer := 0;
  v_total integer;
  v_items_count integer;
  v_lines jsonb := '[]'::jsonb;
  v_order_id uuid := gen_random_uuid();
  v_order_number text;
  v_customer_name text;
  v_phone text;
  v_address text;
  v_notes text;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if p_order_type is null or p_order_type not in ('delivery', 'pickup') then
    raise exception 'INVALID_ORDER_TYPE';
  end if;

  if p_customer_name is null
    or char_length(trim(p_customer_name)) < 3
    or char_length(trim(p_customer_name)) > 80
  then
    raise exception 'INVALID_NAME';
  end if;
  v_customer_name := trim(p_customer_name);

  if p_phone is null or trim(p_phone) !~ '^\+?[0-9\s-]{8,16}$' then
    raise exception 'INVALID_PHONE';
  end if;
  v_phone := trim(p_phone);

  if p_order_type = 'delivery' then
    if p_address is null or char_length(trim(p_address)) < 10 then
      raise exception 'INVALID_ADDRESS';
    end if;
    v_address := trim(p_address);
  else
    v_address := null;
  end if;

  if p_notes is not null and char_length(trim(p_notes)) > 500 then
    raise exception 'INVALID_NOTES';
  end if;
  v_notes := nullif(trim(coalesce(p_notes, '')), '');

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'INVALID_ITEMS';
  end if;

  v_items_count := jsonb_array_length(p_items);
  if v_items_count < 1 or v_items_count > 30 then
    raise exception 'INVALID_ITEMS';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    if jsonb_typeof(v_item) <> 'object' then
      raise exception 'INVALID_ITEMS';
    end if;

    begin
      v_quantity := (v_item ->> 'quantity')::integer;
    exception
      when others then
        raise exception 'INVALID_ITEMS';
    end;

    if v_quantity is null or v_quantity < 1 or v_quantity > 20 then
      raise exception 'INVALID_ITEMS';
    end if;

    select products.id, products.name, products.base_price
    into v_product_id, v_product_name, v_base_price
    from public.products
    join public.categories on categories.id = products.category_id
    where products.slug = nullif(trim(v_item ->> 'productSlug'), '')
      and products.is_active
      and categories.is_active;

    if not found then
      raise exception 'PRODUCT_NOT_FOUND';
    end if;

    select count(*)
    into v_variant_count
    from public.product_variants
    where product_id = v_product_id;

    v_variant_slug := nullif(trim(v_item ->> 'variantSlug'), '');
    v_variant_name := null;
    v_variant_price := null;

    if v_variant_count > 0 then
      if v_variant_slug is null then
        raise exception 'VARIANT_REQUIRED';
      end if;

      select name, price
      into v_variant_name, v_variant_price
      from public.product_variants
      where product_id = v_product_id
        and slug = v_variant_slug;

      if not found then
        raise exception 'VARIANT_NOT_FOUND';
      end if;

      v_unit_price := v_variant_price;
    else
      if v_variant_slug is not null then
        raise exception 'VARIANT_NOT_FOUND';
      end if;
      v_unit_price := v_base_price;
    end if;

    v_line_total := v_unit_price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;

    v_lines := v_lines || jsonb_build_object(
      'product_id', v_product_id,
      'product_name', v_product_name,
      'variant_slug', v_variant_slug,
      'variant_name', v_variant_name,
      'unit_price', v_unit_price,
      'quantity', v_quantity,
      'line_total', v_line_total
    );
  end loop;

  if p_order_type = 'delivery' and v_subtotal < 25000 then
    v_delivery_fee := 1500;
  end if;

  v_total := v_subtotal + v_delivery_fee;
  v_order_number :=
    'M'
    || to_char(now(), 'YYMMDD')
    || '-'
    || lpad(nextval('public.order_number_seq')::text, 4, '0');

  insert into public.orders (
    id, order_number, user_id, status, order_type, subtotal, delivery_fee,
    total, customer_name, phone, address, notes
  )
  values (
    v_order_id, v_order_number, v_user_id, 'pending', p_order_type,
    v_subtotal, v_delivery_fee, v_total, v_customer_name, v_phone,
    v_address, v_notes
  );

  insert into public.order_items (
    order_id, product_id, product_name, variant_slug, variant_name,
    unit_price, quantity, line_total
  )
  select
    v_order_id, line.product_id, line.product_name, line.variant_slug,
    line.variant_name, line.unit_price, line.quantity, line.line_total
  from jsonb_to_recordset(v_lines) as line (
    product_id uuid,
    product_name text,
    variant_slug text,
    variant_name text,
    unit_price integer,
    quantity integer,
    line_total integer
  );

  return jsonb_build_object(
    'orderId', v_order_id,
    'orderNumber', v_order_number,
    'subtotal', v_subtotal,
    'deliveryFee', v_delivery_fee,
    'total', v_total
  );
end;
$$;

revoke all on function public.place_order(
  jsonb, text, text, text, text, text
) from public;
revoke all on function public.place_order(
  jsonb, text, text, text, text, text
) from anon;
grant execute on function public.place_order(
  jsonb, text, text, text, text, text
) to authenticated, service_role;
