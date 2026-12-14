"use client";

import Link from "next/link";
import { ArrowRight, Loader2, LogIn, ShoppingBag, Trash2, TriangleAlert } from "lucide-react";
import type { Product } from "@/lib/types";
import { effectiveAvailable, formatIDR, formatProductPrice } from "@/lib/utils";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";

export function CartView({
  products,
  loggedIn,
}: {
  products: Product[];
  loggedIn: boolean;
}) {
  const { items, ready, setQuantity, remove } = useCart();
  const productMap = new Map(products.map((product) => [product.id, product]));
  const lines = items.map((line) => ({ line, product: productMap.get(line.productId) }));
  const availableLines = lines.filter(
    (entry): entry is { line: (typeof items)[number]; product: Product } =>
      Boolean(entry.product && effectiveAvailable(entry.product)),
  );
  const unavailable = lines.filter(
    (entry) => !entry.product || !effectiveAvailable(entry.product),
  );
  const total = availableLines.reduce(
    (sum, entry) => sum + entry.product.price * entry.line.quantity,
    0,
  );
  const count = availableLines.reduce((sum, entry) => sum + entry.line.quantity, 0);

  if (!ready) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto flex max-w-md items-center justify-center gap-3 text-sm text-cocoa-400">
          <Loader2 className="h-4 w-4 animate-spin" /> Memuat keranjang...
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16 sm:py-24">
        <div className="card mx-auto max-w-lg px-8 py-14 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-cream-100 text-cocoa-600">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h1 className="mt-6 font-display text-4xl text-cocoa-950">Keranjang masih kosong</h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa-500">
            Pilih dessert favoritmu dulu, lalu kembali ke sini untuk menyelesaikan pesanan.
          </p>
          <Link href="/menu" className="btn-primary mt-7 px-7">
            Lihat Menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Your Cart</p>
          <h1 className="mt-3 font-display text-5xl tracking-tight text-cocoa-950">Keranjang</h1>
          <p className="mt-2 text-sm text-cocoa-500">
            {count} item siap dipesan. Periksa kembali sebelum checkout.
          </p>
        </div>
        <Link href="/menu" className="text-sm font-semibold text-cocoa-600 underline-offset-4 hover:underline">
          + Tambah produk lain
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_0.8fr] lg:items-start">
        <div className="space-y-4">
          {unavailable.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-amber-900">
                    {unavailable.length} produk tidak lagi tersedia
                  </p>
                  <p className="mt-1 text-[11px] text-amber-800">
                    Produk dengan stok habis tidak dapat dipesan. Hapus dari keranjang untuk
                    melanjutkan checkout.
                  </p>
                  <div className="mt-3 space-y-2">
                    {unavailable.map((entry) => (
                      <div key={entry.line.productId} className="flex items-center justify-between gap-3">
                        <span className="text-[11px] text-amber-900">
                          {entry.product?.name ?? "Produk"} (jumlah {entry.line.quantity}) · Sold Out
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(entry.line.productId)}
                          className="text-[11px] font-semibold text-amber-900 underline underline-offset-2"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {availableLines.map(({ product, line }) => {
            const maxQuantity = Math.max(1, Math.min(50, product.stock));
            return (
              <article
                key={product.id}
                className="flex gap-4 rounded-3xl border border-cocoa-100 bg-white p-4 shadow-card sm:gap-5 sm:p-5"
              >
                <Link href={`/menu/${product.slug}`} className="shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-24 w-24 rounded-2xl object-cover sm:h-28 sm:w-28"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-caramel-600">
                        {product.category}
                      </p>
                      <h2 className="mt-1 truncate font-display text-xl text-cocoa-900">
                        <Link href={`/menu/${product.slug}`}>{product.name}</Link>
                      </h2>
                      <p className="mt-1 text-xs text-cocoa-400">{formatProductPrice(product)}</p>
                      <p className="mt-0.5 text-[10px] font-medium text-cocoa-300">
                        Stok tersisa {product.stock}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-cocoa-400 transition hover:bg-red-50 hover:text-red-600"
                      aria-label={`Hapus ${product.name} dari keranjang`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <QuantityStepper
                      value={line.quantity}
                      min={1}
                      max={maxQuantity}
                      size="sm"
                      onChange={(next) => setQuantity(product.id, next)}
                      label={`Jumlah ${product.name}`}
                    />
                    <p className="text-sm font-bold text-cocoa-900">
                      {formatIDR(product.price * line.quantity)}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="card sticky top-24 p-6">
          <h2 className="font-display text-2xl text-cocoa-900">Ringkasan Pesanan</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4 text-cocoa-500">
              <dt>Subtotal ({count} item)</dt>
              <dd className="font-semibold text-cocoa-800">{formatIDR(total)}</dd>
            </div>
            <div className="flex justify-between gap-4 text-cocoa-500">
              <dt>Pengiriman</dt>
              <dd className="text-[11px] text-cocoa-400">Dipilih saat checkout</dd>
            </div>
            <div className="divider !my-4" />
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-500">
                Total Sementara
              </dt>
              <dd className="font-display text-3xl text-cocoa-950">{formatIDR(total)}</dd>
            </div>
          </dl>

          {unavailable.length > 0 ? (
            <div className="btn-primary mt-6 w-full cursor-not-allowed opacity-50">
              Hapus produk tak tersedia
            </div>
          ) : loggedIn ? (
            <Link href="/checkout" className="btn-primary mt-6 w-full">
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link href="/login?next=/checkout" className="btn-primary mt-6 w-full">
              <LogIn className="h-4 w-4" /> Login untuk Checkout
            </Link>
          )}
          <p className="mt-4 text-center text-[10px] leading-relaxed text-cocoa-400">
            {loggedIn
              ? "Checkout cepat dengan data akun tersimpan dan poin member kamu."
              : "Customer wajib login sebelum memesan agar pesanan lebih aman dan dapat dilacak."}
          </p>
          <div className="mt-5 rounded-2xl bg-cream-100 p-4 text-[11px] leading-relaxed text-cocoa-500">
            <strong className="font-semibold text-cocoa-700">Pre-order H-2.</strong> Pesanan dibuat
            fresh sesuai tanggal yang kamu pilih di halaman checkout.
          </div>
        </aside>
      </div>
    </div>
  );
}
