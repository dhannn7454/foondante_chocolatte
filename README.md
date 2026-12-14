# Fondante.Chocolate by Gungraka

Sistem digitalisasi usaha brownies Fondante.Chocolate: **customer website** dan **admin dashboard** dalam satu aplikasi Next.js yang terhubung ke database yang sama.

## Teknologi

- **Next.js 15 (App Router)** + TypeScript
- **Tailwind CSS** dengan design system premium bakery (cream, cokelat, beige)
- **Supabase** — PostgreSQL, Authentication, Storage
- **Lucide Icons**
- **Row Level Security** + RPC guest checkout (tanpa mengekspos Service Role Key)

## Fitur

### Customer
- Create Account & Login customer (email + kata sandi), plus tombol Login with Google saat Supabase OAuth aktif
- Checkout wajib login; data akun dipakai ulang otomatis untuk pemesanan berikutnya
- Member Card dengan nomor member, tier (Bronze/Silver/Gold), dan saldo poin
- Poin otomatis (1 poin / Rp10.000, 1 poin = Rp100) yang bisa ditukar menjadi diskon saat checkout
- Our Menu dengan filter kategori dan ketersediaan; produk stok 0 berlabel **Sold Out** dan tidak bisa dipesan
- Cart persisten (localStorage): tambah/kurangi, hapus, batas stok, subtotal
- Checkout: pickup/delivery, alamat pengantaran, biaya ongkir, metode Transfer/QRIS, ringkasan & total
- Pembayaran manual: unggah bukti pembayaran, status pembayaran tercatat, menunggu verifikasi admin
- Halaman akun: riwayat pesanan, status real-time, notifikasi in-app, profil
- Timeline status pesanan + notifikasi saat pesanan siap diambil/dikirim
- Struk digital PDF yang dapat diunduh setelah transaksi
- My Orders (nomor pesanan + WhatsApp) tetap tersedia
- Fully responsive (mobile, tablet, desktop)

### Admin
- Login admin (Supabase Auth / akun demo)
- Dashboard: total pesanan, status pembayaran/pesanan, pesanan terbaru, peringatan stok
- Orders: filter status, pencarian, detail pelanggan, alamat pengantaran, verifikasi/tolak pembayaran, ubah status, hapus
- Products: tambah/edit/hapus, upload foto, harga, stok, kategori, ketersediaan
- Master Category: tambah/edit/hapus kategori; kategori aktif muncul sebagai filter customer
- Inventory: bahan baku manual + stok produk otomatis berkurang saat pembayaran diverifikasi (idempotent)
- Reports: laporan penjualan dengan filter periode, total penjualan, jumlah transaksi, detail produk & status
- Settings: identitas toko, ongkir, minimum gratis ongkir, rekening bank, catatan QRIS, batas stok

### Tidak termasuk (sesuai batasan proyek)
Payment gateway otomatis, aplikasi native, akuntansi, integrasi pemasok, pengadaan otomatis, pengiriman otomatis, iklan/media sosial. Pembayaran dilakukan manual (transfer/QRIS) dan diverifikasi admin.

---

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>.

### Mode Demo (tanpa Supabase)

Jika `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` kosong, aplikasi otomatis memakai **Mode Demo**:

- Data disimpan di `.data/db.json` (dibuat otomatis, tidak masuk git)
- Semua fitur berfungsi penuh, termasuk login admin dan customer
- Tersedia 3 produk, 6 bahan baku, 4 pesanan contoh, dan 1 akun customer contoh

Akun demo default:

| Peran | Email | Password |
| --- | --- | --- |
| Admin | `admin@fondante.id` | `fondante123` |
| Customer | `nadia@example.com` | `customer123` |

Ubah lewat `.env.local`:

```env
DEMO_ADMIN_EMAIL=admin@fondante.id
DEMO_ADMIN_PASSWORD=fondante123
DEMO_SESSION_SECRET=ganti-dengan-string-acak-panjang
```

> Mode Demo adalah fallback pengembangan. Untuk produksi dan data permanen, gunakan Supabase.

---

## Setup Supabase (produksi)

1. Buat project baru di <https://supabase.com>.
2. Buka **SQL Editor**, jalankan isi [`supabase/schema.sql`](supabase/schema.sql).
3. Jalankan [`supabase/seed.sql`](supabase/seed.sql) untuk produk, bahan baku, dan settings awal.
4. Buat admin:
   - **Authentication → Users → Add user**, isi email + password, centang **Auto Confirm User**.
   - Jalankan snippet di bagian bawah `seed.sql` dengan email admin tersebut untuk memasukkan profil ke tabel `admins`.
5. Salin `.env.example` menjadi `.env.local` dan isi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=https://domain-kamu.com
```

6. Isi `NEXT_PUBLIC_SITE_URL` dengan domain produksi (dipakai untuk `sitemap.xml`, `robots.txt`, dan redirect OAuth).
7. Login customer memakai Supabase Auth (email/password). Untuk **Login with Google**, aktifkan provider Google di **Authentication → Providers → Google** dan tambahkan `https://domain-kamu.com/auth/callback` ke Redirect URLs.
8. Restart server. Aplikasi otomatis beralih dari Mode Demo ke Supabase. Login admin di `/admin/login`.

### Yang dibuat otomatis oleh schema
- Tabel `admins`, `categories`, `products`, `customers`, `orders`, `order_items`, `order_events`, `notifications`, `inventory`, `settings`
- Relasi + index + trigger `updated_at`
- RLS pada seluruh tabel (customer hanya akses data miliknya, admin via `is_admin()`)
- RPC `create_order` (hitung harga/poin/ongkir dari DB), `submit_payment_proof`, `verify_order_payment` (idempotent), `adjust_product_stock`, `get_order_by_number`
- Bucket Storage `product-images` dan `payment-proofs`

### Keamanan
- Tidak ada Service Role Key di aplikasi maupun browser. Hanya anon key yang memang aman dipublikasikan.
- Pembuatan pesanan, unggah bukti, verifikasi pembayaran, dan pengurangan stok berjalan lewat RPC `security definer`.
- Customer hanya dapat membaca pesanan/notifikasi miliknya (`auth.uid()`), admin diproteksi `is_admin()`.
- Stok hanya dikurangi sekali saat pembayaran diverifikasi (`stock_applied`), sehingga refresh/pembayaran ulang tidak mengurangi stok ganda.
- Harga, diskon poin, dan ongkir selalu dihitung ulang di server/database.

---

## Struktur folder

```
src/
├─ app/
│  ├─ (shop)/                 # Customer website
│  │  ├─ page.tsx             # Home
│  │  ├─ menu/                # Our Menu + filter + detail produk
│  │  ├─ about/
│  │  ├─ cart/
│  │  ├─ checkout/            # Pickup/delivery, poin, metode bayar
│  │  ├─ login/ register/     # Akun customer
│  │  ├─ account/             # Member card, poin, notifikasi, riwayat
│  │  ├─ track/               # My Orders (nomor + WhatsApp)
│  │  └─ order/[orderNumber]/ # Pembayaran, timeline, struk PDF
│  ├─ auth/callback/          # OAuth Google (Supabase)
│  ├─ admin/
│  │  ├─ login/
│  │  └─ (dashboard)/         # Dashboard, Orders, Products, Categories, Inventory, Reports, Settings
│  └─ actions/                # Server Actions (orders, produk, kategori, inventory, settings, auth)
├─ components/
│  ├─ shop/                   # Header, footer, cart, checkout, receipt, dll.
│  └─ admin/                  # Shell, tables, forms, modals
├─ lib/
│  ├─ data/                   # Repository Supabase + fallback demo
│  ├─ supabase/server.ts
│  ├─ auth.ts                 # Sesi admin
│  ├─ customer-auth.ts        # Sesi customer + Google OAuth
│  ├─ types.ts
│  └─ utils.ts
└─ middleware.ts              # Proteksi /admin + refresh sesi Supabase
supabase/
├─ schema.sql
└─ seed.sql
public/images/                # Foto produk & brand
```

## Alur data

- Satu repository interface (`lib/data`) dipakai oleh customer dan admin.
- Jika env Supabase tersedia → `supabase-repo.ts`; jika tidak → `demo-store.ts`.
- Perubahan admin memanggil Server Actions → repository → database → `revalidatePath`, sehingga website customer langsung menampilkan data terbaru.
- Harga pesanan **selalu dihitung ulang di server** dari harga produk di database.

## Script

```bash
npm run dev        # development
npm run build      # production build
npm run start      # jalankan hasil build
npm run typecheck  # cek TypeScript
```

## Reset data demo

Hentikan server, hapus folder `.data`, lalu jalankan ulang. Seed baru akan dibuat otomatis
(3 produk, 6 bahan baku, 4 pesanan contoh, dan 1 akun customer contoh).

## Catatan aset

Foto demo berasal dari [Unsplash](https://unsplash.com) dan bebas digunakan sesuai Unsplash
License:

- Hero / login: `photo-1606313564200-e75d5e30476c`
- Almond Brownies: `photo-1780682570683-71754767f8cc`
- Choco Chip Brownies: `photo-1515037893149-de7f840978e2`
- Original Brownies: `photo-1769434128994-fa6634bf6310`
- About: `photo-1762922425478-7049c54bfbec`

Ganti dengan foto produk asli melalui **Admin → Products → Edit → Foto Produk** (mendukung
upload JPG/PNG/WEBP hingga 3 MB ke Supabase Storage).
