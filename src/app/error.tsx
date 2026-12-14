"use client";

import { useEffect } from "react";
import { RefreshCcw, TriangleAlert } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-5">
      <div className="max-w-md text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <TriangleAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-4xl text-cocoa-950">Ada sedikit masalah</h1>
        <p className="mt-3 text-sm leading-relaxed text-cocoa-500">
          Halaman ini gagal dimuat. Coba muat ulang — pesanan dan data yang sudah tersimpan tidak
          akan hilang.
        </p>
        <button type="button" onClick={reset} className="btn-primary mt-6">
          <RefreshCcw className="h-4 w-4" /> Coba lagi
        </button>
      </div>
    </div>
  );
}
