import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock3, Package, Sparkles, Star } from "lucide-react";
import { getRepository } from "@/lib/data";
import { ProductPurchase } from "@/components/shop/product-purchase";
import { ProductCard } from "@/components/shop/product-card";
import { cn, effectiveAvailable, formatProductPrice } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const repo = await getRepository();
  const product = await repo.getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const repo = await getRepository();
  const product = await repo.getProductBySlug(slug);
  if (!product) notFound();
  const available = effectiveAvailable(product);

  const all = await repo.getProducts();
  const related = all.filter((item) => item.id !== product.id).slice(0, 2);

  return (
    <>
      <div className="container-page pt-7">
        <nav className="flex items-center gap-2 text-xs text-cocoa-400" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-cocoa-700">Home</Link>
          <span>/</span>
          <Link href="/menu" className="transition hover:text-cocoa-700">Our Menu</Link>
          <span>/</span>
          <span className="text-cocoa-700">{product.name}</span>
        </nav>
      </div>

      <section className="container-page grid gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-16">
        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] bg-cream-200 shadow-lift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.image_url}
              alt={product.name}
              className="aspect-[4/5] w-full object-cover sm:aspect-square lg:aspect-[4/5]"
            />
          </div>
          <div className="absolute left-5 top-5 flex flex-wrap gap-2">
            <span
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-sm",
                available
                  ? "bg-cream-50/95 text-cocoa-700"
                  : "bg-red-600/90 text-cream-50",
              )}
            >
              {available ? "Available" : "Sold Out"}
            </span>
            {product.is_best_seller && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-caramel-500 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream-50 shadow-sm">
                <Star className="h-3 w-3 fill-current" /> Best Seller
              </span>
            )}
            {product.free_topping && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-600 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream-50 shadow-sm">
                <Sparkles className="h-3 w-3" /> Free Topping
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <Link
            href="/menu"
            className="inline-flex w-fit items-center gap-2 text-xs font-medium text-cocoa-400 transition hover:text-cocoa-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke menu
          </Link>

          <p className="eyebrow mt-7">{product.category}</p>
          <h1 className="mt-3 font-display text-5xl leading-none tracking-tight text-cocoa-950 sm:text-6xl">
            {product.name}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <p className="font-display text-3xl text-caramel-600">{formatProductPrice(product)}</p>
            {product.variant && (
              <span className="rounded-full border border-cocoa-200 bg-white px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-cocoa-600">
                {product.variant}
              </span>
            )}
            <span
              className={cn(
                "rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.1em]",
                available
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200"
                  : "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
              )}
            >
              {available ? `Available · stok ${product.stock}` : "Sold Out"}
            </span>
          </div>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-cocoa-500">
            {product.description}
          </p>

          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs text-cocoa-500">
            {[
              product.free_topping ? "Bebas pilih topping" : "Cokelat premium",
              product.is_best_seller ? "Best Seller" : "Dibuat fresh",
              "Tanpa pengawet",
            ].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-sage-600" /> {item}
              </span>
            ))}
          </div>

          <div className="mt-8 max-w-sm border-t border-cocoa-100 pt-7">
            <ProductPurchase product={product} size="detail" />
            <p className="mt-3 text-center text-[11px] text-cocoa-400">
              Maksimal 50 pcs per produk dalam satu pesanan.
            </p>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-cocoa-100 bg-white p-4">
              <Clock3 className="h-4 w-4 text-caramel-600" />
              <p className="mt-2 text-xs font-semibold text-cocoa-900">Pre-order H-2</p>
              <p className="mt-1 text-[11px] leading-relaxed text-cocoa-500">
                Pesanan disiapkan fresh sesuai tanggal yang kamu pilih.
              </p>
            </div>
            <div className="rounded-2xl border border-cocoa-100 bg-white p-4">
              <Package className="h-4 w-4 text-caramel-600" />
              <p className="mt-2 text-xs font-semibold text-cocoa-900">Penyimpanan</p>
              <p className="mt-1 text-[11px] leading-relaxed text-cocoa-500">
                Simpan di wadah kedap udara atau suhu dingin agar tekstur tetap nikmat.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="rounded-3xl border border-cocoa-100 bg-cream-100/70 p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-caramel-600" />
            <div>
              <h2 className="text-sm font-semibold text-cocoa-900">Cara menikmati yang kami rekomendasikan</h2>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-cocoa-500">
                Nikmati dalam keadaan dingin untuk tekstur lembut, atau biarkan sebentar di suhu
                ruang agar rasa cokelatnya lebih terbuka. Untuk Signature, pilih topping favoritmu
                saat checkout dan nikmati bersama kopi hitam atau teh tanpa gula.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="container-page py-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">You May Also Like</p>
              <h2 className="mt-3 font-display text-4xl text-cocoa-900">Menu lainnya</h2>
            </div>
            <Link href="/menu" className="text-xs font-semibold text-cocoa-600 underline-offset-4 hover:underline">
              Semua menu
            </Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-2">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
