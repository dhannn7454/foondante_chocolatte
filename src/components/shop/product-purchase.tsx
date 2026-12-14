"use client";

import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { cn, effectiveAvailable, formatIDR } from "@/lib/utils";
import { useCart } from "./cart-provider";

export function ProductPurchase({
  product,
  size = "card",
}: {
  product: Product;
  size?: "card" | "detail";
}) {
  const { add } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const available = effectiveAvailable(product);
  const disabled = !available;
  const maxQuantity = Math.max(1, Math.min(50, product.stock));

  useEffect(() => {
    setQuantity((value) => Math.min(value, maxQuantity));
  }, [maxQuantity]);

  function handleAdd() {
    if (disabled) return;
    add(product.id, quantity);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className={cn("space-y-3", size === "detail" && "space-y-5")}>
      <div className="flex items-center gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cocoa-500">
          Jumlah
        </span>
        <div
          className={cn(
            "inline-flex items-center rounded-full border border-cocoa-200 bg-white",
            size === "detail" ? "h-12" : "h-10",
          )}
        >
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="flex h-full w-10 items-center justify-center rounded-l-full text-cocoa-600 transition hover:bg-cream-100 disabled:opacity-30"
            aria-label="Kurangi jumlah"
            disabled={quantity <= 1 || disabled}
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span
            className="w-8 text-center text-sm font-semibold tabular-nums text-cocoa-900"
            aria-live="polite"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((value) => Math.min(maxQuantity, value + 1))}
            className="flex h-full w-10 items-center justify-center rounded-r-full text-cocoa-600 transition hover:bg-cream-100 disabled:opacity-30"
            aria-label="Tambah jumlah"
            disabled={quantity >= maxQuantity || disabled}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        {available && (
          <span className="text-[10px] text-cocoa-400">Sisa {product.stock}</span>
        )}
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={disabled}
        className={cn(
          "group w-full",
          size === "detail" ? "btn-primary h-14 text-base" : "btn-primary h-11 text-[13px]",
          added && "bg-sage-600 hover:bg-sage-600",
        )}
      >
        {disabled ? (
          "Sold Out · Tidak Tersedia"
        ) : added ? (
          <>
            <Check className="h-4 w-4" /> Ditambahkan
          </>
        ) : (
          <>
            <ShoppingBag className="h-4 w-4" />
            Add to Cart
            {size === "detail" && (
              <span className="ml-1 text-cream-200/70">· {formatIDR(product.price * quantity)}</span>
            )}
          </>
        )}
      </button>
    </div>
  );
}
