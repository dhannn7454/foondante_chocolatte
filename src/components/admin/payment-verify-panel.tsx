"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BadgeCheck,
  FileImage,
  Loader2,
  ShieldCheck,
  ShieldX,
  Truck,
  Wallet,
} from "lucide-react";
import { verifyPaymentAction } from "@/app/actions/orders";
import type { OrderWithItems } from "@/lib/types";
import {
  cn,
  formatIDR,
  formatPhoneDisplay,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_META,
} from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";

export function PaymentVerifyPanel({ order }: { order: OrderWithItems }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(
    null,
  );
  const meta = PAYMENT_STATUS_META[order.payment_status];
  const isImage =
    order.payment_proof_url.startsWith("data:image") ||
    /\.(jpg|jpeg|png|webp)(\?|$)/i.test(order.payment_proof_url);

  async function verify(approve: boolean) {
    if (loading) return;
    setLoading(approve ? "approve" : "reject");
    setFeedback(null);
    const result = await verifyPaymentAction(order.id, approve);
    setLoading(null);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.message });
      return;
    }
    setFeedback({ kind: "success", text: result.message ?? "Pembayaran diperbarui." });
    router.refresh();
  }

  return (
    <>
      <section className="admin-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-cocoa-900">Pembayaran</h2>
            <p className="mt-0.5 text-[10px] text-cocoa-400">
              Verifikasi pembayaran sebelum pesanan diproses.
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold ring-1 ring-inset",
              meta.className,
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
            {meta.label}
          </span>
        </div>

        <dl className="mt-4 space-y-2.5 text-xs">
          <div className="flex justify-between gap-3">
            <dt className="text-cocoa-400">Metode</dt>
            <dd className="font-semibold text-cocoa-900">{PAYMENT_METHOD_LABEL[order.payment_method]}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-cocoa-400">Jumlah</dt>
            <dd className="font-semibold text-cocoa-900">{formatIDR(order.total)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-cocoa-400">Stok</dt>
            <dd className="font-medium text-cocoa-700">
              {order.stock_applied ? "Sudah dikurangi" : "Belum dikurangi"}
            </dd>
          </div>
        </dl>

        <div className="mt-4 rounded-2xl border border-cocoa-100 bg-cream-50 p-3">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
            Bukti Pembayaran
          </p>
          {order.payment_proof_url ? (
            <div className="mt-2">
              {isImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={order.payment_proof_url}
                  alt={`Bukti pembayaran ${order.order_number}`}
                  className="max-h-44 w-full rounded-xl border border-cocoa-100 object-contain"
                />
              ) : (
                <div className="flex items-center gap-2 text-[11px] text-cocoa-600">
                  <FileImage className="h-4 w-4 text-caramel-600" /> File bukti pembayaran
                </div>
              )}
              <a
                href={order.payment_proof_url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex text-[10px] font-semibold text-cocoa-700 underline underline-offset-2"
              >
                Buka bukti pembayaran
              </a>
            </div>
          ) : (
            <p className="mt-1.5 text-[10px] leading-relaxed text-cocoa-400">
              Customer belum mengunggah bukti pembayaran.
            </p>
          )}
        </div>

        {order.payment_status === "paid" ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-[11px] leading-relaxed text-emerald-800">
              Pembayaran terverifikasi. Stok sudah dikurangi dan poin customer telah ditambahkan.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => verify(true)}
              disabled={Boolean(loading)}
              className="btn-primary btn-sm w-full"
            >
              {loading === "approve" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              Verifikasi Pembayaran
            </button>
            <button
              type="button"
              onClick={() => setConfirmReject(true)}
              disabled={Boolean(loading)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              {loading === "reject" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldX className="h-3.5 w-3.5" />
              )}
              Tolak Pembayaran
            </button>
            <p className="flex items-start gap-1.5 text-[9px] leading-relaxed text-cocoa-400">
              <Wallet className="mt-0.5 h-3 w-3 shrink-0" /> Verifikasi akan mengurangi stok dan
              memberi poin. Tolak akan membatalkan pesanan dan mengembalikan poin yang dipakai.
            </p>
          </div>
        )}

        {feedback && (
          <p
            role="status"
            className={cn(
              "mt-3 rounded-xl px-3 py-2 text-[10px] leading-relaxed",
              feedback.kind === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
            )}
          >
            {feedback.text}
          </p>
        )}
      </section>

      <ConfirmDialog
        open={confirmReject}
        title="Tolak pembayaran?"
        description={`Pesanan ${order.order_number} akan dibatalkan dan poin yang dipakai dikembalikan ke customer. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Tolak Pembayaran"
        onClose={() => setConfirmReject(false)}
        onConfirm={async () => {
          setConfirmReject(false);
          await verify(false);
        }}
      />
    </>
  );
}
