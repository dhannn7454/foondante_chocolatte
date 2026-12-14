"use client";

import { useState } from "react";
import { Loader2, Search, ShieldCheck } from "lucide-react";
import { lookupOrderAction } from "@/app/actions/orders";
import type { OrderWithItems } from "@/lib/types";
import { OrderReceipt } from "./order-receipt";

export function OrderLookup({
  defaultOrderNumber = "",
  whatsapp,
}: {
  defaultOrderNumber?: string;
  whatsapp?: string;
}) {
  const [orderNumber, setOrderNumber] = useState(defaultOrderNumber);
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setMessage("");
    setOrder(null);
    try {
      const result = await lookupOrderAction(orderNumber, phone);
      if (!result.ok) {
        setMessage(result.message);
      } else {
        setOrder(result.data ?? null);
      }
    } catch {
      setMessage("Gagal mencari pesanan. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  if (order) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sage-500/20 bg-sage-500/[0.07] px-4 py-3 sm:flex-row sm:items-center">
          <p className="inline-flex items-center gap-2 text-xs font-medium text-sage-600">
            <ShieldCheck className="h-4 w-4" /> Pesanan ditemukan dan terverifikasi.
          </p>
          <button
            type="button"
            onClick={() => {
              setOrder(null);
              setPhone("");
              setMessage("");
            }}
            className="text-[11px] font-semibold text-cocoa-600 underline underline-offset-4 hover:text-cocoa-900"
          >
            Cari pesanan lain
          </button>
        </div>
        <OrderReceipt order={order} whatsapp={whatsapp} />
      </div>
    );
  }

  return (
    <div className="card p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-100 text-cocoa-700">
          <Search className="h-4 w-4" />
        </span>
        <div>
          <h2 className="font-display text-2xl text-cocoa-900">Lacak Pesanan</h2>
          <p className="text-[11px] text-cocoa-400">Gunakan nomor pesanan dan nomor WhatsApp yang sama.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="lookup-number" className="label">Nomor Pesanan</label>
          <input
            id="lookup-number"
            className="field uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
            placeholder="FND-XXXXXX-XXXX"
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            autoComplete="off"
            required
          />
        </div>
        <div>
          <label htmlFor="lookup-phone" className="label">Nomor WhatsApp</label>
          <input
            id="lookup-phone"
            className="field"
            placeholder="0812 3456 7890"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            inputMode="tel"
            autoComplete="tel"
            required
          />
        </div>

        {message && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-relaxed text-red-700">
            {message}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Mencari pesanan...
            </>
          ) : (
            <>
              <Search className="h-4 w-4" /> Lihat Pesanan
            </>
          )}
        </button>
      </form>

      <p className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-cocoa-400">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-600" />
        Demi keamanan, detail pesanan hanya ditampilkan jika nomor pesanan dan nomor WhatsApp
        cocok. Tidak perlu membuat akun.
      </p>
    </div>
  );
}
