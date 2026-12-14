"use client";

import { useState } from "react";
import { Loader2, TriangleAlert, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Hapus",
  onConfirm,
  onClose,
  danger = true,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
  onClose: () => void;
  danger?: boolean;
}) {
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleConfirm() {
    if (loading) return;
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-cocoa-950/45 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="relative w-full max-w-md rounded-3xl border border-cocoa-100 bg-white p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-cocoa-400 transition hover:bg-cream-100"
          aria-label="Tutup"
        >
          <X className="h-4 w-4" />
        </button>
        <span
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-full",
            danger ? "bg-red-50 text-red-600" : "bg-cream-100 text-cocoa-700",
          )}
        >
          <TriangleAlert className="h-5 w-5" />
        </span>
        <h2 id="confirm-title" className="mt-4 font-display text-2xl text-cocoa-950">
          {title}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-cocoa-500">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn-secondary btn-sm" onClick={onClose} disabled={loading}>
            Batal
          </button>
          <button
            type="button"
            className={cn("btn-sm", danger ? "btn-danger" : "btn-primary")}
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
