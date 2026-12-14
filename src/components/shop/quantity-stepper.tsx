"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 50,
  size = "md",
  disabled = false,
  label = "Jumlah",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md";
  disabled?: boolean;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-cocoa-200 bg-white",
        size === "sm" ? "h-9" : "h-11",
      )}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        className="flex h-full w-9 items-center justify-center rounded-l-full text-cocoa-600 transition hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-30"
        aria-label="Kurangi jumlah"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums text-cocoa-900" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        className="flex h-full w-9 items-center justify-center rounded-r-full text-cocoa-600 transition hover:bg-cream-100 disabled:cursor-not-allowed disabled:opacity-30"
        aria-label="Tambah jumlah"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
