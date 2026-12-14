-- ============================================================================
-- FONDANTE.CHOCOLATE BY GUNGRAKA
-- Supabase schema + Row Level Security (versi lengkap: member, poin, stok,
-- pembayaran manual, notifikasi, laporan).
-- Jalankan seluruh file ini di Supabase SQL Editor (sekali / berulang aman).
-- ============================================================================

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. ADMIN
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.admins (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default 'Admin Fondante',
  created_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. CATEGORIES
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. PRODUCTS
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  category text not null default 'Signature',
  variant text not null default '',
  price numeric(12, 2) not null check (price >= 0),
  price_unit text not null default 'box',
  image_url text not null default '',
  stock integer not null default 0 check (stock >= 0),
  is_available boolean not null default true,
  is_best_seller boolean not null default false,
  free_topping boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products add column if not exists category_id uuid references public.categories(id) on delete set null;
alter table public.products add column if not exists category text not null default 'Signature';
alter table public.products add column if not exists variant text not null default '';
alter table public.products add column if not exists price_unit text not null default 'box';
alter table public.products add column if not exists stock integer not null default 0;
alter table public.products add column if not exists is_best_seller boolean not null default false;
alter table public.products add column if not exists free_topping boolean not null default false;

create index if not exists products_category_idx on public.products(category);
create index if not exists products_category_id_idx on public.products(category_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. CUSTOMERS (profil member, terhubung ke auth.users)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.customers (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Member Fondante',
  email text not null unique,
  phone text not null default '',
  member_code text not null unique,
  points integer not null default 0 check (points >= 0),
  total_spent numeric(14, 2) not null default 0 check (total_spent >= 0),
  total_orders integer not null default 0 check (total_orders >= 0),
  provider text not null default 'password' check (provider in ('password', 'google')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. ORDERS
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  needed_date date not null,
  needed_time time not null,
  notes text not null default '',
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  discount numeric(12, 2) not null default 0 check (discount >= 0),
  delivery_fee numeric(12, 2) not null default 0 check (delivery_fee >= 0),
  total numeric(12, 2) not null default 0 check (total >= 0),
  points_used integer not null default 0 check (points_used >= 0),
  points_earned integer not null default 0 check (points_earned >= 0),
  points_awarded boolean not null default false,
  points_refunded boolean not null default false,
  delivery_method text not null default 'pickup' check (delivery_method in ('pickup', 'delivery')),
  recipient_name text not null default '',
  recipient_phone text not null default '',
  delivery_address text not null default '',
  delivery_notes text not null default '',
  payment_method text not null default 'transfer' check (payment_method in ('transfer', 'qris')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending_verification', 'paid', 'rejected')),
  payment_proof_url text not null default '',
  paid_at timestamptz,
  stock_applied boolean not null default false,
  status text not null default 'awaiting_payment',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders add column if not exists customer_id uuid references public.customers(id) on delete set null;
alter table public.orders add column if not exists subtotal numeric(12, 2) not null default 0;
alter table public.orders add column if not exists discount numeric(12, 2) not null default 0;
alter table public.orders add column if not exists delivery_fee numeric(12, 2) not null default 0;
alter table public.orders add column if not exists points_used integer not null default 0;
alter table public.orders add column if not exists points_earned integer not null default 0;
alter table public.orders add column if not exists points_awarded boolean not null default false;
alter table public.orders add column if not exists points_refunded boolean not null default false;
alter table public.orders add column if not exists delivery_method text not null default 'pickup';
alter table public.orders add column if not exists recipient_name text not null default '';
alter table public.orders add column if not exists recipient_phone text not null default '';
alter table public.orders add column if not exists delivery_address text not null default '';
alter table public.orders add column if not exists delivery_notes text not null default '';
alter table public.orders add column if not exists payment_method text not null default 'transfer';
alter table public.orders add column if not exists payment_status text not null default 'unpaid';
alter table public.orders add column if not exists payment_proof_url text not null default '';
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders add column if not exists stock_applied boolean not null default false;

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('awaiting_payment', 'paid', 'processing', 'baking', 'ready', 'completed', 'cancelled'));

alter table public.orders drop constraint if exists orders_delivery_method_check;
alter table public.orders add constraint orders_delivery_method_check
  check (delivery_method in ('pickup', 'delivery'));

alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check
  check (payment_method in ('transfer', 'qris'));

alter table public.orders drop constraint if exists orders_payment_status_check;
alter table public.orders add constraint orders_payment_status_check
  check (payment_status in ('unpaid', 'pending_verification', 'paid', 'rejected'));

create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_payment_status_idx on public.orders(payment_status);
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_customer_phone_idx on public.orders(customer_phone);
create index if not exists orders_customer_id_idx on public.orders(customer_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. ORDER ITEMS
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity between 1 and 99),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. ORDER EVENTS (riwayat status)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists order_events_order_id_idx on public.order_events(order_id);

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. NOTIFICATIONS (notifikasi in-app customer)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  order_number text not null default '',
  title text not null,
  body text not null default '',
  type text not null default 'system' check (type in ('order', 'payment', 'points', 'system')),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_customer_idx on public.notifications(customer_id, is_read);

-- ─────────────────────────────────────────────────────────────────────────────
-- 9. INVENTORY (bahan baku)
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  quantity numeric(12, 2) not null default 0 check (quantity >= 0),
  unit text not null default 'gram',
  low_stock_threshold numeric(12, 2) not null default 0 check (low_stock_threshold >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 10. SETTINGS
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'FONDANTÉ CHOCOLATE',
  whatsapp text not null default '6281234567890',
  address text not null default '',
  opening_hours text not null default '',
  low_stock_threshold integer not null default 500 check (low_stock_threshold >= 0),
  delivery_fee integer not null default 10000 check (delivery_fee >= 0),
  free_delivery_min integer not null default 250000 check (free_delivery_min >= 0),
  bank_name text not null default 'BCA',
  bank_account_number text not null default '',
  bank_account_name text not null default '',
  qris_note text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.settings add column if not exists delivery_fee integer not null default 10000;
alter table public.settings add column if not exists free_delivery_min integer not null default 250000;
alter table public.settings add column if not exists bank_name text not null default 'BCA';
alter table public.settings add column if not exists bank_account_number text not null default '';
alter table public.settings add column if not exists bank_account_name text not null default '';
alter table public.settings add column if not exists qris_note text not null default '';

-- ─────────────────────────────────────────────────────────────────────────────
-- TRIGGERS updated_at
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at before update on public.customers
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists inventory_set_updated_at on public.inventory;
create trigger inventory_set_updated_at before update on public.inventory
  for each row execute function public.set_updated_at();

drop trigger if exists settings_set_updated_at on public.settings;
create trigger settings_set_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- ─────────────────────────────────────────────────────────────────────────────
-- HELPER: is_admin()
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (select 1 from public.admins where id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- TRIGGER: buat profil customer otomatis saat user auth baru dibuat.
-- Berlaku untuk signup email/password maupun Google OAuth.
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.customers (id, name, email, phone, member_code, provider)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      'Member Fondante'
    ),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'FNDM-' || upper(substr(replace(new.id::text, '-', ''), 1, 10)),
    case when coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then 'google' else 'password' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─────────────────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────────────────────
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.notifications enable row level security;
alter table public.inventory enable row level security;
alter table public.settings enable row level security;

-- Admin: baca profil sendiri.
drop policy if exists "admins_read_self" on public.admins;
create policy "admins_read_self" on public.admins
  for select to authenticated using (auth.uid() = id);

-- Categories: publik baca kategori aktif, admin akses penuh.
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all" on public.categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Products: produk aktif (termasuk stok 0 agar tampil Sold Out) untuk publik.
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select to anon, authenticated
  using (is_available = true or public.is_admin());

drop policy if exists "products_admin_all" on public.products;
create policy "products_admin_all" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Customers: pemilik & admin.
drop policy if exists "customers_read_own" on public.customers;
create policy "customers_read_own" on public.customers
  for select to authenticated using (auth.uid() = id or public.is_admin());

drop policy if exists "customers_insert_own" on public.customers;
create policy "customers_insert_own" on public.customers
  for insert to authenticated with check (auth.uid() = id);

drop policy if exists "customers_update_own" on public.customers;
create policy "customers_update_own" on public.customers
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "customers_admin_all" on public.customers;
create policy "customers_admin_all" on public.customers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders: customer baca miliknya, admin penuh.
drop policy if exists "orders_read_own" on public.orders;
create policy "orders_read_own" on public.orders
  for select to authenticated using (customer_id = auth.uid() or public.is_admin());

drop policy if exists "orders_admin_all" on public.orders;
create policy "orders_admin_all" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Order items: customer baca item pesanannya, admin penuh.
drop policy if exists "order_items_read_own" on public.order_items;
create policy "order_items_read_own" on public.order_items
  for select to authenticated using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.customer_id = auth.uid()
    )
  );

drop policy if exists "order_items_admin_all" on public.order_items;
create policy "order_items_admin_all" on public.order_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Order events.
drop policy if exists "order_events_read_own" on public.order_events;
create policy "order_events_read_own" on public.order_events
  for select to authenticated using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = order_events.order_id and o.customer_id = auth.uid()
    )
  );

drop policy if exists "order_events_admin_all" on public.order_events;
create policy "order_events_admin_all" on public.order_events
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Notifications.
drop policy if exists "notifications_read_own" on public.notifications;
create policy "notifications_read_own" on public.notifications
  for select to authenticated using (customer_id = auth.uid() or public.is_admin());

drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications
  for update to authenticated using (customer_id = auth.uid()) with check (customer_id = auth.uid());

drop policy if exists "notifications_admin_all" on public.notifications;
create policy "notifications_admin_all" on public.notifications
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Inventory: admin.
drop policy if exists "inventory_admin_all" on public.inventory;
create policy "inventory_admin_all" on public.inventory
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Settings.
drop policy if exists "settings_public_read" on public.settings;
create policy "settings_public_read" on public.settings
  for select to anon, authenticated using (true);

drop policy if exists "settings_admin_all" on public.settings;
create policy "settings_admin_all" on public.settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ─────────────────────────────────────────────────────────────────────────────
-- RPC: create_order  (checkout customer login)
-- Menghitung harga dari database, memakai poin, membuat order + item + event.
-- Stok belum dikurangi — dikurangi saat pembayaran diverifikasi admin.
-- ─────────────────────────────────────────────────────────────────────────────
drop function if exists public.create_order(text, text, date, time, text, jsonb);
drop function if exists public.create_order(date, time, text, text, text, text, text, text, text, integer, jsonb);

create or replace function public.create_order(
  p_needed_date date,
  p_needed_time time,
  p_notes text,
  p_delivery_method text,
  p_recipient_name text,
  p_recipient_phone text,
  p_delivery_address text,
  p_delivery_notes text,
  p_payment_method text,
  p_points_used integer,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_customer public.customers%rowtype;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(12,2) := 0;
  v_delivery_fee numeric(12,2) := 0;
  v_discount numeric(12,2) := 0;
  v_total numeric(12,2) := 0;
  v_points_used integer := greatest(coalesce(p_points_used, 0), 0);
  v_max_points integer := 0;
  v_earned integer := 0;
  v_item_count integer;
  v_available_count integer;
  v_method text := case when p_delivery_method = 'delivery' then 'delivery' else 'pickup' end;
  v_pay text := case when p_payment_method = 'qris' then 'qris' else 'transfer' end;
  v_settings public.settings%rowtype;
  v_attempt integer := 0;
begin
  select * into v_customer from public.customers where id = auth.uid();
  if not found then
    raise exception 'Silakan login sebagai customer terlebih dahulu.';
  end if;

  if length(btrim(coalesce(p_notes, ''))) > 500 then
    raise exception 'Catatan maksimal 500 karakter.';
  end if;
  if p_needed_date is null or p_needed_date < current_date then
    raise exception 'Tanggal kebutuhan tidak valid.';
  end if;
  if p_needed_time is null then
    raise exception 'Waktu kebutuhan tidak valid.';
  end if;
  if v_method = 'delivery' then
    if length(btrim(coalesce(p_recipient_name, ''))) < 2 then
      raise exception 'Nama penerima tidak valid.';
    end if;
    if length(btrim(coalesce(p_delivery_address, ''))) < 10 then
      raise exception 'Alamat pengantaran tidak valid.';
    end if;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Keranjang masih kosong.';
  end if;
  v_item_count := jsonb_array_length(p_items);
  if v_item_count < 1 or v_item_count > 10 then
    raise exception 'Jumlah jenis produk tidak valid.';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer)
    where x.product_id is null or x.quantity is null or x.quantity < 1 or x.quantity > 50
  ) then
    raise exception 'Jumlah produk tidak valid.';
  end if;
  if (
    select count(distinct x.product_id) from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer)
  ) <> v_item_count then
    raise exception 'Ada produk duplikat dalam pesanan.';
  end if;

  -- Validasi produk aktif dan stok mencukupi.
  select count(*) into v_available_count
  from public.products p
  where p.is_available = true
    and p.stock >= (
      select x.quantity from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer)
      where x.product_id = p.id
    )
    and p.id in (select x.product_id from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer));
  if v_available_count <> v_item_count then
    raise exception 'Salah satu produk tidak tersedia atau stok tidak mencukupi.';
  end if;

  select coalesce(sum(p.price * x.quantity), 0) into v_subtotal
  from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer)
  join public.products p on p.id = x.product_id;

  select * into v_settings from public.settings where id = 1;
  if v_method = 'delivery' then
    if coalesce(v_settings.free_delivery_min, 0) > 0 and v_subtotal >= v_settings.free_delivery_min then
      v_delivery_fee := 0;
    else
      v_delivery_fee := coalesce(v_settings.delivery_fee, 0);
    end if;
  end if;

  v_max_points := least(v_customer.points, floor((v_subtotal + v_delivery_fee) / 100)::integer);
  if v_points_used > v_max_points then
    raise exception 'Poin yang ditukar melebihi poin tersedia.';
  end if;
  v_discount := v_points_used * 100;
  v_total := greatest(v_subtotal + v_delivery_fee - v_discount, 0);
  v_earned := floor(v_total / 10000)::integer;

  if v_points_used > 0 then
    update public.customers
      set points = points - v_points_used, updated_at = now()
      where id = v_customer.id;
  end if;

  loop
    v_attempt := v_attempt + 1;
    v_order_number := 'FND-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' ||
      upper(substr(md5(random()::text || clock_timestamp()::text), 1, 4));
    exit when not exists (select 1 from public.orders o where o.order_number = v_order_number);
    if v_attempt >= 10 then
      raise exception 'Gagal membuat nomor pesanan. Silakan coba lagi.';
    end if;
  end loop;

  insert into public.orders (
    order_number, customer_id, customer_name, customer_phone, needed_date, needed_time, notes,
    subtotal, discount, delivery_fee, total, points_used, points_earned,
    delivery_method, recipient_name, recipient_phone, delivery_address, delivery_notes,
    payment_method, payment_status, status
  ) values (
    v_order_number, v_customer.id, v_customer.name, v_customer.phone, p_needed_date, p_needed_time,
    btrim(coalesce(p_notes, '')), v_subtotal, v_discount, v_delivery_fee, v_total,
    v_points_used, v_earned, v_method,
    case when v_method = 'delivery' then btrim(coalesce(p_recipient_name, '')) else '' end,
    case when v_method = 'delivery' then regexp_replace(coalesce(p_recipient_phone, ''), '\D', '', 'g') else '' end,
    case when v_method = 'delivery' then btrim(coalesce(p_delivery_address, '')) else '' end,
    case when v_method = 'delivery' then btrim(coalesce(p_delivery_notes, '')) else '' end,
    v_pay, 'unpaid', 'awaiting_payment'
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, product_name, unit_price, quantity, subtotal)
  select v_order_id, p.id, p.name, p.price, x.quantity, p.price * x.quantity
  from jsonb_to_recordset(p_items) as x(product_id uuid, quantity integer)
  join public.products p on p.id = x.product_id;

  insert into public.order_events (order_id, status, note)
  values (v_order_id, 'awaiting_payment', 'Pesanan dibuat dan menunggu pembayaran.');

  insert into public.notifications (customer_id, order_id, order_number, title, body, type)
  values (
    v_customer.id, v_order_id, v_order_number, 'Pesanan dibuat',
    'Pesanan ' || v_order_number || ' berhasil dibuat. Selesaikan pembayaran agar kami dapat memprosesnya.',
    'order'
  );

  return jsonb_build_object('id', v_order_id, 'order_number', v_order_number);
end;
$$;

revoke all on function public.create_order(date, time, text, text, text, text, text, text, text, integer, jsonb) from public;
grant execute on function public.create_order(date, time, text, text, text, text, text, text, text, integer, jsonb) to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- RPC: submit_payment_proof
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.submit_payment_proof(
  p_order_id uuid,
  p_proof_url text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where id = p_order_id;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_order.customer_id is distinct from auth.uid() then
    raise exception 'Pesanan bukan milik akun ini.';
  end if;
  if v_order.payment_status = 'paid' then
    raise exception 'Pesanan ini sudah dibayar.';
  end if;

  update public.orders
    set payment_proof_url = p_proof_url,
        payment_status = 'pending_verification',
        updated_at = now()
    where id = p_order_id;

  insert into public.order_events (order_id, status, note)
  values (p_order_id, 'payment', 'Bukti pembayaran diunggah, menunggu verifikasi admin.');

  insert into public.notifications (customer_id, order_id, order_number, title, body, type)
  values (
    v_order.customer_id, p_order_id, v_order.order_number, 'Bukti pembayaran diterima',
    'Bukti pembayaran pesanan ' || v_order.order_number || ' sedang diverifikasi.',
    'payment'
  );
end;
$$;

revoke all on function public.submit_payment_proof(uuid, text) from public;
grant execute on function public.submit_payment_proof(uuid, text) to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- RPC: verify_order_payment (admin)
-- Hanya memproses/mengurangi stok sekali (idempotent via stock_applied).
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.verify_order_payment(
  p_order_id uuid,
  p_approve boolean
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_shortage text;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang dapat memverifikasi pembayaran.';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Pesanan tidak ditemukan.';
  end if;

  if p_approve then
    if v_order.payment_status = 'paid' then
      return;
    end if;

    if not v_order.stock_applied then
      select string_agg(p.name, ', ') into v_shortage
      from public.order_items oi
      join public.products p on p.id = oi.product_id
      where oi.order_id = p_order_id and p.stock < oi.quantity;
      if v_shortage is not null then
        raise exception 'Stok tidak mencukupi: %', v_shortage;
      end if;

      update public.products p
        set stock = greatest(0, p.stock - oi.quantity), updated_at = now()
        from public.order_items oi
        where oi.order_id = p_order_id and p.id = oi.product_id;
    end if;

    update public.orders
      set payment_status = 'paid',
          paid_at = now(),
          stock_applied = true,
          points_awarded = true,
          status = case when status in ('awaiting_payment', 'cancelled') then 'paid' else status end,
          updated_at = now()
      where id = p_order_id;

    if v_order.customer_id is not null then
      if not v_order.points_awarded then
        update public.customers
          set points = points + v_order.points_earned,
              total_spent = total_spent + v_order.total,
              total_orders = total_orders + 1,
              updated_at = now()
          where id = v_order.customer_id;
        insert into public.notifications (customer_id, order_id, order_number, title, body, type)
        values (
          v_order.customer_id, p_order_id, v_order.order_number,
          'Kamu mendapat ' || v_order.points_earned || ' poin',
          'Terima kasih! Poin dari pesanan ' || v_order.order_number || ' sudah masuk.',
          'points'
        );
      end if;
      insert into public.notifications (customer_id, order_id, order_number, title, body, type)
      values (
        v_order.customer_id, p_order_id, v_order.order_number, 'Pembayaran berhasil',
        'Pembayaran pesanan ' || v_order.order_number || ' sudah diverifikasi.',
        'payment'
      );
    end if;

    insert into public.order_events (order_id, status, note)
    values (p_order_id, 'paid', 'Pembayaran berhasil diverifikasi.');
  else
    if v_order.payment_status = 'rejected' then
      return;
    end if;
    update public.orders
      set payment_status = 'rejected', status = 'cancelled', updated_at = now()
      where id = p_order_id;
    if v_order.customer_id is not null and v_order.points_used > 0 and not v_order.points_refunded then
      update public.customers
        set points = points + v_order.points_used, updated_at = now()
        where id = v_order.customer_id;
      update public.orders set points_refunded = true where id = p_order_id;
    end if;
    insert into public.order_events (order_id, status, note)
    values (p_order_id, 'cancelled', 'Pembayaran ditolak. Pesanan dibatalkan.');
    if v_order.customer_id is not null then
      insert into public.notifications (customer_id, order_id, order_number, title, body, type)
      values (
        v_order.customer_id, p_order_id, v_order.order_number, 'Pembayaran ditolak',
        'Pembayaran pesanan ' || v_order.order_number || ' tidak dapat diverifikasi.',
        'payment'
      );
    end if;
  end if;
end;
$$;

revoke all on function public.verify_order_payment(uuid, boolean) from public;
grant execute on function public.verify_order_payment(uuid, boolean) to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- RPC: adjust_product_stock (admin)
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.adjust_product_stock(
  p_product_id uuid,
  p_delta integer
)
returns setof public.products
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang dapat mengubah stok.';
  end if;
  return query
    update public.products
      set stock = greatest(0, stock + p_delta), updated_at = now()
      where id = p_product_id
      returning *;
end;
$$;

revoke all on function public.adjust_product_stock(uuid, integer) from public;
grant execute on function public.adjust_product_stock(uuid, integer) to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- RPC: get_order_by_number (legacy verification: nomor + WhatsApp)
-- ─────────────────────────────────────────────────────────────────────────────
create or replace function public.get_order_by_number(
  p_order_number text,
  p_phone text
)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'id', o.id,
    'order_number', o.order_number,
    'customer_id', o.customer_id,
    'customer_name', o.customer_name,
    'customer_phone', o.customer_phone,
    'needed_date', o.needed_date,
    'needed_time', o.needed_time,
    'notes', o.notes,
    'subtotal', o.subtotal,
    'discount', o.discount,
    'delivery_fee', o.delivery_fee,
    'total', o.total,
    'points_used', o.points_used,
    'points_earned', o.points_earned,
    'points_awarded', o.points_awarded,
    'points_refunded', o.points_refunded,
    'delivery_method', o.delivery_method,
    'recipient_name', o.recipient_name,
    'recipient_phone', o.recipient_phone,
    'delivery_address', o.delivery_address,
    'delivery_notes', o.delivery_notes,
    'payment_method', o.payment_method,
    'payment_status', o.payment_status,
    'payment_proof_url', o.payment_proof_url,
    'paid_at', o.paid_at,
    'stock_applied', o.stock_applied,
    'status', o.status,
    'created_at', o.created_at,
    'updated_at', o.updated_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', oi.id, 'order_id', oi.order_id, 'product_id', oi.product_id,
        'product_name', oi.product_name, 'unit_price', oi.unit_price,
        'quantity', oi.quantity, 'subtotal', oi.subtotal
      ) order by oi.created_at)
      from public.order_items oi where oi.order_id = o.id
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'order_id', e.order_id, 'status', e.status,
        'note', e.note, 'created_at', e.created_at
      ) order by e.created_at)
      from public.order_events e where e.order_id = o.id
    ), '[]'::jsonb)
  )
  from public.orders o
  where upper(o.order_number) = upper(btrim(coalesce(p_order_number, '')))
    and regexp_replace(o.customer_phone, '\D', '', 'g') =
        regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')
  limit 1;
$$;

revoke all on function public.get_order_by_number(text, text) from public;
grant execute on function public.get_order_by_number(text, text) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- STORAGE
-- ─────────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

insert into storage.buckets (id, name, public)
values ('payment-proofs', 'payment-proofs', true)
on conflict (id) do update set public = true;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');

drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "payment_proofs_public_read" on storage.objects;
create policy "payment_proofs_public_read" on storage.objects
  for select using (bucket_id = 'payment-proofs');

drop policy if exists "payment_proofs_customer_insert" on storage.objects;
create policy "payment_proofs_customer_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'payment-proofs');
