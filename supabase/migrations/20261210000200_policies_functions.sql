-- Mouslim ordering — access control, server-side pricing, and admin functions.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

-- Profiles ------------------------------------------------------------------
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Categories ----------------------------------------------------------------
drop policy if exists categories_select_active_or_admin on public.categories;
create policy categories_select_active_or_admin
  on public.categories for select
  to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists categories_insert_admin on public.categories;
create policy categories_insert_admin
  on public.categories for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists categories_update_admin on public.categories;
create policy categories_update_admin
  on public.categories for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists categories_delete_admin on public.categories;
create policy categories_delete_admin
  on public.categories for delete
  to authenticated
  using (public.is_admin());

-- Products ------------------------------------------------------------------
drop policy if exists products_select_active_or_admin on public.products;
create policy products_select_active_or_admin
  on public.products for select
  to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists products_insert_admin on public.products;
create policy products_insert_admin
  on public.products for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists products_update_admin on public.products;
create policy products_update_admin
  on public.products for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists products_delete_admin on public.products;
create policy products_delete_admin
  on public.products for delete
  to authenticated
  using (public.is_admin());

-- Product variants ----------------------------------------------------------
drop policy if exists variants_select_active_or_admin on public.product_variants;
create policy variants_select_active_or_admin
  on public.product_variants for select
  to anon, authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.products
      where products.id = product_variants.product_id
        and products.is_active
    )
  );

drop policy if exists variants_insert_admin on public.product_variants;
create policy variants_insert_admin
  on public.product_variants for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists variants_update_admin on public.product_variants;
create policy variants_update_admin
  on public.product_variants for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists variants_delete_admin on public.product_variants;
create policy variants_delete_admin
  on public.product_variants for delete
  to authenticated
  using (public.is_admin());

-- Orders --------------------------------------------------------------------
drop policy if exists orders_select_own_or_admin on public.orders;
create policy orders_select_own_or_admin
  on public.orders for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists orders_update_admin on public.orders;
create policy orders_update_admin
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists order_items_select_own_or_admin on public.order_items;
create policy order_items_select_own_or_admin
  on public.order_items for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

drop policy if exists payments_select_own_or_admin on public.payments;
create policy payments_select_own_or_admin
  on public.payments for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.orders
      where orders.id = payments.order_id
        and orders.user_id = auth.uid()
    )
  );

-- Place an order ------------------------------------------------------------
-- The browser never determines a price. The function looks up the live menu,
-- validates the payload, calculates delivery, and snapshots every line.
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
    total, payment_status, customer_name, phone, address, notes
  )
  values (
    v_order_id, v_order_number, v_user_id, 'pending', p_order_type,
    v_subtotal, v_delivery_fee, v_total, 'unpaid', v_customer_name, v_phone,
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

-- Confirm the demo-only mock payment ---------------------------------------
create or replace function public.confirm_mock_payment(
  p_order_id uuid,
  p_reference text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order public.orders%rowtype;
begin
  if v_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if p_reference is null or char_length(trim(p_reference)) < 6 then
    raise exception 'INVALID_REFERENCE';
  end if;

  select *
  into v_order
  from public.orders
  where id = p_order_id
    and user_id = v_user_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_order.payment_status = 'mock_paid' then
    return jsonb_build_object(
      'paymentStatus', 'mock_paid',
      'total', v_order.total
    );
  end if;

  if v_order.payment_status <> 'unpaid' then
    raise exception 'PAYMENT_NOT_ALLOWED';
  end if;

  insert into public.payments (
    order_id, provider, provider_reference, status, amount
  )
  values (
    v_order.id, 'mock', trim(p_reference), 'mock_paid', v_order.total
  );

  update public.orders
  set payment_status = 'mock_paid'
  where id = v_order.id;

  return jsonb_build_object(
    'paymentStatus', 'mock_paid',
    'total', v_order.total
  );
end;
$$;

revoke all on function public.confirm_mock_payment(uuid, text) from public;
revoke all on function public.confirm_mock_payment(uuid, text) from anon;
grant execute on function public.confirm_mock_payment(uuid, text)
  to authenticated, service_role;

-- Admin product create/update ----------------------------------------------
create or replace function public.admin_save_product(
  p_product_id uuid,
  p_name text,
  p_slug text,
  p_description text,
  p_category_id uuid,
  p_base_price integer,
  p_is_active boolean,
  p_is_featured boolean,
  p_variants jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product_id uuid := p_product_id;
  v_variant jsonb;
  v_slug text;
  v_price integer;
  v_count integer := 0;
  v_distinct integer := 0;
begin
  if not public.is_admin() then
    raise exception 'ADMIN_REQUIRED';
  end if;

  if p_name is null
    or char_length(trim(p_name)) < 2
    or char_length(trim(p_name)) > 80
  then
    raise exception 'INVALID_NAME';
  end if;

  if p_slug is null
    or char_length(trim(p_slug)) < 2
    or char_length(trim(p_slug)) > 120
    or trim(p_slug) ~ '[/?#[:space:]]'
  then
    raise exception 'INVALID_SLUG';
  end if;

  if p_description is not null and char_length(p_description) > 500 then
    raise exception 'INVALID_DESCRIPTION';
  end if;

  if p_base_price is null or p_base_price < 0 or p_base_price > 1000000 then
    raise exception 'INVALID_PRICE';
  end if;

  if p_category_id is null
    or not exists (
      select 1 from public.categories where id = p_category_id
    )
  then
    raise exception 'CATEGORY_NOT_FOUND';
  end if;

  p_variants := coalesce(p_variants, '[]'::jsonb);
  if jsonb_typeof(p_variants) <> 'array' then
    raise exception 'INVALID_VARIANTS';
  end if;
  if jsonb_array_length(p_variants) > 3 then
    raise exception 'INVALID_VARIANTS';
  end if;

  select count(*), count(distinct value ->> 'slug')
  into v_count, v_distinct
  from jsonb_array_elements(p_variants);

  if v_count <> v_distinct then
    raise exception 'DUPLICATE_VARIANTS';
  end if;

  if p_product_id is null then
    insert into public.products (
      category_id, name, slug, description, base_price,
      is_active, is_featured, sort_order
    )
    values (
      p_category_id, trim(p_name), lower(trim(p_slug)),
      nullif(trim(coalesce(p_description, '')), ''),
      p_base_price, coalesce(p_is_active, true),
      coalesce(p_is_featured, false),
      coalesce(
        (
          select max(sort_order) + 1
          from public.products
          where category_id = p_category_id
        ),
        0
      )
    )
    returning id into v_product_id;
  else
    update public.products
    set
      category_id = p_category_id,
      name = trim(p_name),
      slug = lower(trim(p_slug)),
      description = nullif(trim(coalesce(p_description, '')), ''),
      base_price = p_base_price,
      is_active = coalesce(p_is_active, true),
      is_featured = coalesce(p_is_featured, false)
    where id = p_product_id;

    if not found then
      raise exception 'PRODUCT_NOT_FOUND';
    end if;
  end if;

  delete from public.product_variants where product_id = v_product_id;

  for v_variant in select value from jsonb_array_elements(p_variants)
  loop
    if jsonb_typeof(v_variant) <> 'object' then
      raise exception 'INVALID_VARIANTS';
    end if;

    v_slug := lower(trim(v_variant ->> 'slug'));
    if v_slug is null or v_slug not in ('medium', 'large', 'xl') then
      raise exception 'INVALID_VARIANTS';
    end if;

    begin
      v_price := (v_variant ->> 'price')::integer;
    exception
      when others then
        raise exception 'INVALID_PRICE';
    end;

    if v_price is null or v_price < 0 or v_price > 1000000 then
      raise exception 'INVALID_PRICE';
    end if;

    insert into public.product_variants (
      product_id, slug, name, price, sort_order
    )
    values (
      v_product_id,
      v_slug,
      case v_slug
        when 'medium' then 'وسط'
        when 'large' then 'كبير'
        when 'xl' then 'كبير أوي'
      end,
      v_price,
      case v_slug
        when 'medium' then 1
        when 'large' then 2
        when 'xl' then 3
      end
    );
  end loop;

  return v_product_id;
end;
$$;

revoke all on function public.admin_save_product(
  uuid, text, text, text, uuid, integer, boolean, boolean, jsonb
) from public;
revoke all on function public.admin_save_product(
  uuid, text, text, text, uuid, integer, boolean, boolean, jsonb
) from anon;
grant execute on function public.admin_save_product(
  uuid, text, text, text, uuid, integer, boolean, boolean, jsonb
) to authenticated, service_role;

-- Data API privileges -------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select on public.categories, public.products, public.product_variants
  to anon, authenticated;
grant select, insert, update, delete
  on public.categories, public.products, public.product_variants
  to authenticated;

grant select, update on public.profiles to authenticated;

grant select on public.orders, public.order_items, public.payments
  to authenticated;
grant update on public.orders to authenticated;

grant usage, select on sequence public.order_number_seq to authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
