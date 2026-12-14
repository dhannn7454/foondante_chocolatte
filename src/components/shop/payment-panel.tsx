"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  FileImage,
  Landmark,
  Loader2,
  QrCode,
  ShieldAlert,
  Upload,
  Wallet,
} from "lucide-react";
import { submitPaymentProofAction } from "@/app/actions/orders";
import type { OrderWithItems } from "@/lib/types";
import { cn, formatIDR, formatDateTime, PAYMENT_STATUS_META } from "@/lib/utils";

export function PaymentPanel({
  order,
  settings,
  canUpload,
}: {
  order: OrderWithItems;
  settings: {
    bank_name: string;
    bank_account_number: string;
    bank_account_name: string;
    qris_note: string;
  };
  canUpload: boolean;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const meta = PAYMENT_STATUS_META[order.payment_status];
  const isPaid = order.payment_status === "paid";
  const isReview = order.payment_status === "pending_verification";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading) return;
    if (!file) {
      setError("Pilih file bukti pembayaran terlebih dahulu.");
      return;
    }
    setUploading(true);
    setError("");
    setMessage("");
    const data = new FormData();
    data.set("order_id", order.id);
    data.set("proof", file);
    try {
      const result = await submitPaymentProofAction(data);
      if (!result.ok) {
        setError(result.message);
        setUploading(false);
        return;
      }
      setMessage(result.message ?? "Bukti pembayaran terkirim.");
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      setUploading(false);
      router.refresh();
    } catch {
      setError("Gagal mengirim bukti pembayaran. Coba lagi.");
      setUploading(false);
    }
  }

  return (
    <section className="admin-card">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h2 className="font-display text-2xl text-cocoa-900">Pembayaran</h2>
          <p className="mt-1 text-[11px] leading-relaxed text-cocoa-400">
            Pesanan diproses setelah pembayaran berhasil diverifikasi admin.
          </p>
        </div>
        <span
          className={cn(
            "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold ring-1 ring-inset",
            meta.className,
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
          {meta.label}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl bg-cream-100 px-4 py-3">
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-500">
          Jumlah yang harus dibayar
        </span>
        <span className="font-display text-2xl text-cocoa-950">{formatIDR(order.total)}</span>
      </div>

      {isPaid ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <p className="text-xs font-semibold text-emerald-900">Pembayaran sudah diverifikasi</p>
            <p className="mt-0.5 text-[11px] text-emerald-800">
              {order.paid_at ? `Diverifikasi pada ${formatDateTime(order.paid_at)}.` : "Terima kasih!"}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-cocoa-100 bg-white p-4">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-cocoa-400">
                <Landmark className="h-3.5 w-3.5 text-caramel-600" /> Transfer Bank
              </div>
              <p className="mt-2 text-sm font-semibold text-cocoa-900">{settings.bank_name}</p>
              <p className="font-mono text-sm tracking-wide text-cocoa-800">{settings.bank_account_number}</p>
              <p className="mt-0.5 text-[11px] text-cocoa-400">a.n. {settings.bank_account_name}</p>
            </div>
            <div className="rounded-2xl border border-cocoa-100 bg-white p-4">
              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-cocoa-400">
                <QrCode className="h-3.5 w-3.5 text-caramel-600" /> QRIS
              </div>
              <p className="mt-2 text-xs leading-relaxed text-cocoa-500">{settings.qris_note || "Hubungi admin untuk kode QRIS terbaru."}</p>
            </div>
          </div>

          {isReview ? (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
              <div>
                <p className="text-xs font-semibold text-sky-900">Bukti pembayaran sedang diverifikasi</p>
                <p className="mt-0.5 text-[11px] text-sky-800">
                  Kami akan memberi notifikasi setelah pembayaran dikonfirmasi.
                </p>
              </div>
            </div>
          ) : null}

          {order.payment_status === "rejected" && (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <p className="text-xs font-semibold text-red-900">Bukti pembayaran sebelumnya ditolak</p>
                <p className="mt-0.5 text-[11px] text-red-800">
                  Silakan unggah bukti pembayaran yang benar atau hubungi admin.
                </p>
              </div>
            </div>
          )}

          {order.payment_proof_url && (
            <p className="mt-3 flex items-center gap-2 text-[10px] text-cocoa-500">
              <FileImage className="h-3.5 w-3.5 text-caramel-600" />
              Bukti terakhir sudah diunggah.{" "}
              <a
                href={order.payment_proof_url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-cocoa-800 underline underline-offset-2"
              >
                Lihat bukti
              </a>
            </p>
          )}

          {canUpload ? (
            <form onSubmit={handleSubmit} className="mt-4 rounded-2xl border border-dashed border-cocoa-200 bg-cream-50 p-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-cocoa-800">
                <Upload className="h-4 w-4 text-caramel-600" /> Unggah bukti pembayaran
              </div>
              <input
                ref={inputRef}
                id="payment-proof"
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  if (error) setError("");
                }}
                className="mt-3 block w-full cursor-pointer rounded-xl border border-cocoa-200 bg-white px-3 py-2.5 text-[11px] text-cocoa-600 file:mr-3 file:rounded-full file:border-0 file:bg-cocoa-800 file:px-3 file:py-1.5 file:text-[10px] file:font-semibold file:text-cream-50"
              />
              <p className="mt-1.5 text-[10px] text-cocoa-400">
                JPG, PNG, WEBP, atau PDF · maksimal 3 MB.
              </p>
              {error && (
                <div role="alert" className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[10px] text-red-700">
                  {error}
                </div>
              )}
              {message && (
                <div role="status" className="mt-2 flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[10px] text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {message}
                </div>
              )}
              <button
                type="submit"
                disabled={uploading}
                className="btn-primary btn-sm mt-3 w-full"
              >
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wallet className="h-3.5 w-3.5" />}
                {uploading ? "Mengirim..." : "Kirim Bukti Pembayaran"}
              </button>
            </form>
          ) : (
            <p className="mt-4 rounded-xl bg-cream-100 px-3 py-2.5 text-[10px] leading-relaxed text-cocoa-500">
              Login ke akun pemesan untuk mengunggah bukti pembayaran.
            </p>
          )}
        </>
      )}
    </section>
  );
}
