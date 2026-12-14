"use client";

import { useMemo, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { cn, effectiveAvailable } from "@/lib/utils";
import { ProductCard } from "./product-card";

export function MenuBrowser({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [availableOnly, setAvailableOnly] = useState(false);

  const activeCategories = categories.filter((category) => category.is_active);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      if (availableOnly && !effectiveAvailable(product)) return false;
      if (activeCategory === "all") return true;
      if (product.category_id === activeCategory) return true;
      return !product.category_id && product.category === activeCategory;
    });
  }, [products, activeCategory, availableOnly]);

  const availableCount = products.filter((product) => effectiveAvailable(product)).length;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-cocoa-100 bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={cn(
              "shrink-0 rounded-xl px-4 py-2 text-[11px] font-semibold transition",
              activeCategory === "all"
                ? "bg-cocoa-800 text-cream-50"
                : "text-cocoa-500 hover:bg-cream-100 hover:text-cocoa-800",
            )}
          >
            Semua
            <span
              className={cn(
                "ml-1.5 rounded-full px-1.5 py-0.5 text-[9px]",
                activeCategory === "all" ? "bg-white/15 text-cream-100" : "bg-cream-100 text-cocoa-500",
              )}
            >
              {products.length}
            </span>
          </button>
          {activeCategories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.id)}
              className={cn(
                "shrink-0 rounded-xl px-4 py-2 text-[11px] font-semibold transition",
                activeCategory === category.id
                  ? "bg-cocoa-800 text-cream-50"
                  : "text-cocoa-500 hover:bg-cream-100 hover:text-cocoa-800",
              )}
            >
              {category.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={availableOnly}
          onClick={() => setAvailableOnly((value) => !value)}
          className={cn(
            "inline-flex h-10 shrink-0 items-center gap-2.5 rounded-full border px-4 text-[11px] font-semibold transition",
            availableOnly
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-cocoa-200 bg-white text-cocoa-600 hover:bg-cream-50",
          )}
        >
          <span
            className={cn(
              "flex h-4 w-4 items-center justify-center rounded-full border",
              availableOnly ? "border-emerald-600 bg-emerald-600 text-white" : "border-cocoa-300",
            )}
          >
            {availableOnly && <Check className="h-2.5 w-2.5" />}
          </span>
          Hanya yang tersedia
          <span className="rounded-full bg-white/70 px-1.5 py-0.5 text-[9px] text-cocoa-500">
            {availableCount}
          </span>
        </button>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="card mt-7 px-8 py-14 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-caramel-500" />
          <h2 className="mt-4 font-display text-3xl text-cocoa-900">Belum ada produk di filter ini</h2>
          <p className="mt-2 text-sm text-cocoa-500">
            Coba pilih kategori lain atau matikan filter ketersediaan.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("all");
              setAvailableOnly(false);
            }}
            className="btn-secondary btn-sm mt-5"
          >
            Reset filter
          </button>
        </div>
      )}
    </div>
  );
}
