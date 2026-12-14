import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3, Sparkles, Star } from "lucide-react";
import { getRepository } from "@/lib/data";
import { MenuBrowser } from "@/components/shop/menu-browser";
import { cn, effectiveAvailable, formatProductPrice } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Menu & Daftar Harga",
  description:
    "Menu Fondanté Chocolate: Foncup, Signature, dan Minibite. Filter berdasarkan kategori dan ketersediaan, lalu pesan langsung dari website.",
};

const CATEGORY_ICONS = [Clock3, Sparkles, Star];

export default async function MenuPage() {
  const repo = await getRepository();
  const [allProducts, categories] = await Promise.all([
    repo.getProducts(true),
    repo.getCategories(),
  ]);
  // Produk nonaktif disembunyikan; produk aktif dengan stok 0 tetap tampil "Sold Out".
  const products = allProducts.filter((product) => product.is_available);
  const activeCategories = categories.filter((category) => category.is_active);

  return (
    <>
      <section className="hero-glow border-b border-cocoa-100/70">
        <div className="container-page py-14 sm:py-20">
          <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="eyebrow">Our Menu</p>
              <h1 className="mt-5 max-w-2xl font-display text-5xl leading-[0.98] tracking-tight text-cocoa-950 sm:text-6xl">
                Pilihan manis, <span className="italic text-caramel-600">satu standar rasa.</span>
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-cocoa-500">
                Saring menu berdasarkan kategori dan ketersediaan. Produk yang stoknya habis diberi
                label Sold Out dan tidak dapat dipesan.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {activeCategories.slice(0, 3).map((category, index) => {
                const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
                const count = products.filter(
                  (product) =>
                    product.category_id === category.id ||
                    (!product.category_id && product.category === category.name),
                ).length;
                return (
                  <div
                    key={category.id}
                    className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/60 px-4 py-3 backdrop-blur"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-caramel-600" />
                    <div>
                      <p className="text-xs font-semibold text-cocoa-900">{category.name}</p>
                      <p className="text-[10px] text-cocoa-400">
                        {count > 0 ? `${count} produk` : "Segera hadir"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-14 sm:py-20">
        <MenuBrowser products={products} categories={categories} />

        <div className="mt-14 overflow-hidden rounded-3xl border border-cocoa-100 bg-white shadow-card">
          <div className="flex flex-col justify-between gap-2 border-b border-cocoa-100 bg-cream-100/70 px-6 py-5 sm:flex-row sm:items-end sm:px-8">
            <div>
              <p className="eyebrow">Daftar Harga</p>
              <h2 className="mt-2 font-display text-3xl text-cocoa-950">Harga transparan, tanpa kejutan.</h2>
            </div>
            <p className="text-[11px] text-cocoa-400">Semua harga dalam Rupiah.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-cocoa-100 text-[10px] uppercase tracking-[0.14em] text-cocoa-400">
                  <th className="px-6 py-3 font-semibold sm:px-8">Produk</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Varian</th>
                  <th className="px-4 py-3 font-semibold">Harga</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Label</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cocoa-100">
                {products.map((product) => {
                  const available = effectiveAvailable(product);
                  return (
                    <tr key={product.id} className="transition hover:bg-cream-50">
                      <td className="px-6 py-4 sm:px-8">
                        <Link
                          href={`/menu/${product.slug}`}
                          className="font-semibold text-cocoa-900 hover:text-caramel-600"
                        >
                          {product.name}
                        </Link>
                      </td>
                      <td className="px-4 py-4 text-cocoa-500">{product.category}</td>
                      <td className="px-4 py-4 text-cocoa-500">{product.variant || "-"}</td>
                      <td className="whitespace-nowrap px-4 py-4 font-bold text-cocoa-800">
                        {formatProductPrice(product)}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] ring-1 ring-inset",
                            available
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : "bg-red-50 text-red-700 ring-red-200",
                          )}
                        >
                          {available ? "Available" : "Sold Out"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {product.is_best_seller && (
                            <span className="rounded-full bg-caramel-500/15 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-caramel-700">
                              Best Seller
                            </span>
                          )}
                          {product.free_topping && (
                            <span className="rounded-full bg-sage-500/15 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] text-sage-700">
                              Free Topping
                            </span>
                          )}
                          {!product.is_best_seller && !product.free_topping && (
                            <span className="text-[11px] text-cocoa-300">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl bg-cream-100 px-6 py-7 sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="text-sm font-semibold text-cocoa-900">Butuh jumlah banyak atau hampers?</p>
            <p className="mt-1 text-xs text-cocoa-500">
              Pesanan dalam jumlah besar sebaiknya dibuat lebih awal agar jadwal dapur tetap terjaga.
            </p>
          </div>
          <Link href="/about" className="btn-secondary btn-sm whitespace-nowrap">
            Kenali Fondante <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </>
  );
}
