-- Mouslim ordering — core schema.
-- Money is stored as integer piastres (1 EGP = 100 piastres).

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer'
    check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 60),
  slug text not null unique
    check (
      char_length(slug) between 2 and 80
      and slug ~ '^[^/?#[:space:]]+$'
    ),
  description text check (description is null or char_length(description) <= 300),
  image_path text
    check (image_path is null or image_path like '/images/%'),
  sort_order integer not null default 0 check (sort_order between 0 and 999),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories (id) on delete restrict,
  name text not null check (char_length(trim(name)) between 2 and 80),
  slug text not null unique
    check (
      char_length(slug) between 2 and 120
      and slug ~ '^[^/?#[:space:]]+$'
    ),
  description text check (description is null or char_length(description) <= 500),
  base_price integer not null check (base_price between 0 and 1000000),
  image_path text
    check (image_path is null or image_path like '/images/%'),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  slug text not null check (slug in ('medium', 'large', 'xl')),
  name text not null,
  price integer not null check (price between 0 and 1000000),
  sort_order integer not null default 0 check (sort_order between 0 and 99),
  created_at timestamptz not null default now(),
  unique (product_id, slug)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending'
    check (status in (
      'pending', 'confirmed', 'preparing', 'ready',
      'out_for_delivery', 'completed', 'cancelled'
    )),
  order_type text not null check (order_type in ('delivery', 'pickup')),
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'mock_paid', 'failed', 'refunded')),
  customer_name text not null check (char_length(trim(customer_name)) between 3 and 80),
  phone text not null check (phone ~ '^\+?[0-9\s-]{8,16}$'),
  address text check (address is null or char_length(address) <= 250),
  notes text check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint orders_delivery_address_required check (
    order_type <> 'delivery'
    or (address is not null and char_length(trim(address)) >= 10)
  )
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  variant_slug text check (variant_slug is null or variant_slug in ('medium', 'large', 'xl')),
  variant_name text,
  unit_price integer not null check (unit_price between 0 and 1000000),
  quantity integer not null check (quantity between 1 and 20),
  line_total integer not null check (line_total >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  provider text not null default 'mock',
  provider_reference text,
  status text not null check (status in ('pending', 'mock_paid', 'failed', 'refunded')),
  amount integer not null check (amount >= 0),
  created_at timestamptz not null default now()
);

create sequence if not exists public.order_number_seq start with 1001;

create index if not exists products_category_id_idx
  on public.products (category_id);
create index if not exists products_active_sort_idx
  on public.products (is_active, sort_order);
create index if not exists product_variants_product_id_idx
  on public.product_variants (product_id);
create index if not exists orders_user_id_created_at_idx
  on public.orders (user_id, created_at desc);
create index if not exists orders_status_created_at_idx
  on public.orders (status, created_at desc);
create index if not exists order_items_order_id_idx
  on public.order_items (order_id);
create index if not exists payments_order_id_idx
  on public.payments (order_id);

-- Keep updated_at accurate on every mutable table.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- Block role self-promotion. Only a database owner/service role can change
-- roles (for example the Supabase SQL editor).
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role is distinct from old.role
    and current_user not in ('postgres', 'service_role', 'supabase_admin')
  then
    raise exception 'ROLE_CHANGE_FORBIDDEN';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Create a profile for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any auth users created before this migration.
insert into public.profiles (id, full_name, phone)
select
  users.id,
  nullif(trim(users.raw_user_meta_data ->> 'full_name'), ''),
  nullif(trim(users.raw_user_meta_data ->> 'phone'), '')
from auth.users as users
on conflict (id) do nothing;
