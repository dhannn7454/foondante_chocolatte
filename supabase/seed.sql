-- ============================================================================
-- SEED DATA — Fondante.Chocolate
-- Jalankan setelah schema.sql. Tidak membuat pesanan contoh.
-- ============================================================================

-- ── Kategori awal ──────────────────────────────────────────────────────────
insert into public.categories (name, slug, description, sort_order, is_active)
values
  ('Foncup', 'foncup', 'Dessert cokelat dalam cup.', 1, true),
  ('Signature', 'signature', 'Signature dessert dengan free topping.', 2, true),
  ('Minibite', 'minibite', 'Camilan cokelat mini.', 3, true)
on conflict (name) do nothing;

-- ── Produk awal ────────────────────────────────────────────────────────────
insert into public.products (
  name, slug, description, category_id, category, variant, price, price_unit,
  image_url, stock, is_available, is_best_seller, free_topping
)
select 'FONCUP', 'foncup',
  'Dessert cokelat dalam cup dengan tekstur lembut dan rasa cokelat yang nikmat.',
  c.id, c.name, '500 ml', 20000, 'cup', '/images/foncup.jpg', 40, true, false, false
from public.categories c where c.name = 'Foncup'
on conflict (slug) do nothing;

insert into public.products (
  name, slug, description, category_id, category, variant, price, price_unit,
  image_url, stock, is_available, is_best_seller, free_topping
)
select 'SIGNATURE', 'signature',
  'Produk signature Fondanté Chocolate dengan tampilan premium dan topping pilihan pelanggan.',
  c.id, c.name, 'Free Topping', 70000, 'box', '/images/signature.jpg', 25, true, false, true
from public.categories c where c.name = 'Signature'
on conflict (slug) do nothing;

insert into public.products (
  name, slug, description, category_id, category, variant, price, price_unit,
  image_url, stock, is_available, is_best_seller, free_topping
)
select 'MINIBITE', 'minibite',
  'Camilan cokelat mini dengan ukuran praktis dan cocok untuk teman santai.',
  c.id, c.name, 'Mini bite', 5000, 'pcs', '/images/minibite.jpg', 120, true, true, false
from public.categories c where c.name = 'Minibite'
on conflict (slug) do nothing;

-- ── Bahan baku awal ────────────────────────────────────────────────────────
insert into public.inventory (name, quantity, unit, low_stock_threshold)
values
  ('Dark Chocolate Couverture', 2500, 'gram', 1000),
  ('Unsalted Butter', 1800, 'gram', 800),
  ('Almond Slice', 350, 'gram', 500),
  ('Chocolate Chip', 900, 'gram', 500),
  ('Telur Ayam', 24, 'butir', 12),
  ('Gula Kastor', 4000, 'gram', 1000)
on conflict (name) do nothing;

-- ── Pengaturan toko ────────────────────────────────────────────────────────
insert into public.settings (
  id, store_name, whatsapp, address, opening_hours, low_stock_threshold,
  delivery_fee, free_delivery_min, bank_name, bank_account_number, bank_account_name, qris_note
)
values (
  1,
  'FONDANTÉ CHOCOLATE',
  '6281234567890',
  'Jl. Kaliurang KM 5, Sleman, Yogyakarta',
  'Senin – Sabtu, 08.00 – 20.00 WIB',
  500,
  10000,
  250000,
  'BCA',
  '1234567890',
  'Fondante Chocolate by Gungraka',
  'Scan QRIS pada halaman pembayaran atau hubungi admin untuk kode QR terbaru.'
)
on conflict (id) do nothing;

-- ── Membuat profil admin ───────────────────────────────────────────────────
-- LANGKAH WAJIB:
-- 1. Supabase Dashboard → Authentication → Users → Add user.
--    Buat user dengan email + password, centang "Auto Confirm User".
-- 2. Jalankan snippet berikut dengan email admin tersebut:
--
-- insert into public.admins (id, email, full_name)
-- select id, email, coalesce(raw_user_meta_data->>'full_name', 'Admin Fondante')
-- from auth.users
-- where email = 'admin@fondante.id'
-- on conflict (id) do update
--   set email = excluded.email, full_name = excluded.full_name;
--
-- 3. Login di /admin/login menggunakan email & password tersebut.
