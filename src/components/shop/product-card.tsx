import Link from "next/link";
import { ArrowUpRight, Sparkles, Star } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn, effectiveAvailable, formatProductPrice } from "@/lib/utils";
import { ProductPurchase } from "./product-purchase";

export function ProductCard({ product }: { product: Product }) {
  const available = effectiveAvailable(product);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-cocoa-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link
        href={`/menu/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-cream-200"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className={cn(
            "h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]",
            !available && "grayscale",
          )}
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] shadow-sm backdrop-blur",
              available ? "bg-cream-50/95 text-cocoa-700" : "bg-red-600/90 text-cream-50",
            )}
          >
            {available ? "Fresh Batch" : "Sold Out"}
          </span>
          {product.is_best_seller && (
            <span className="inline-flex items-center gap-1 rounded-full bg-caramel-500 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream-50 shadow-sm">
              <Star className="h-3 w-3 fill-current" /> Best Seller
            </span>
          )}
          {product.free_topping && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-600 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream-50 shadow-sm">
              <Sparkles className="h-3 w-3" /> Free Topping
            </span>
          )}
        </div>
        <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-cocoa-800 opacity-0 shadow-sm transition group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-caramel-600">
          {product.category}
        </p>
        <div className="mt-1 flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl leading-tight text-cocoa-900">
            <Link href={`/menu/${product.slug}`} className="transition hover:text-caramel-600">
              {product.name}
            </Link>
          </h3>
          <p className="shrink-0 pt-1 text-sm font-bold text-cocoa-800">
            {formatProductPrice(product)}
          </p>
        </div>
        {product.variant && (
          <p className="mt-1 text-[11px] font-medium text-cocoa-400">{product.variant}</p>
        )}
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-cocoa-500">
          {product.description}
        </p>
        <div className="mt-auto pt-5">
          <ProductPurchase product={product} />
        </div>
      </div>
    </article>
  );
}
