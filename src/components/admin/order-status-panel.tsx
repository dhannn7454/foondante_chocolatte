"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import { deleteOrderAction, updateOrderStatusAction } from "@/app/actions/orders";
import type { OrderStatus } from "@/lib/types";
import { cn, ORDER_STATUSES, STATUS_META } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";

export function OrderStatusPanel({
  orderId,
  orderNumber,
  customerName,
  currentStatus,
}: {
  orderId: string;
  orderNumber: string;
  customerName: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<OrderStatus>(currentStatus);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function save() {
    if (loading || selected === currentStatus) return;
    setLoading(true);
    setFeedback(null);
    const result = await updateOrderStatusAction(orderId, selected);
    if (result.ok) {
      setFeedback({ kind: "success", text: "Status pesanan berhasil diperbarui." });
      router.refresh();
    } else {
      setFeedback({ kind: "error", text: result.message });
      setSelected(currentStatus);
    }
    setLoading(false);
  }

  async function remove() {
    setDeleting(true);
    const result = await deleteOrderAction(orderId);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.message });
      setDeleting(false);
      return;
    }
    router.push("/admin/orders");
    router.refresh();
  }

  return (
    <>
      <section className="admin-card">
        <h2 className="font-display text-2xl text-cocoa-900">Ubah Status</h2>
        <p className="mt-1 text-[10px] leading-relaxed text-cocoa-400">
          Pilih status terbaru lalu simpan. Pelanggan dapat melihat perubahan ini di halaman My
          Orders.
        </p>

        <div className="mt-4 space-y-2">
          {ORDER_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            const active = selected === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelected(status)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition",
                  active
                    ? "border-cocoa-800 bg-cocoa-800 text-cream-50 shadow-soft"
                    : "border-cocoa-100 bg-white text-cocoa-700 hover:border-cocoa-200 hover:bg-cream-50",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                    active ? "border-cream-300" : "border-cocoa-300",
                  )}
                >
                  {active && <span className="h-2 w-2 rounded-full bg-caramel-400" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">{meta.short}</span>
                  <span className={cn("mt-0.5 block text-[10px] leading-relaxed", active ? "text-cream-300/70" : "text-cocoa-400")}>
                    {meta.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <p
            role="status"
            className={cn(
              "mt-3 rounded-xl px-3 py-2 text-[10px] leading-relaxed",
              feedback.kind === "success"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700",
            )}
          >
            {feedback.text}
          </p>
        )}

        <button
          type="button"
          onClick={save}
          disabled={loading || selected === currentStatus}
          className="btn-primary mt-4 w-full btn-sm"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          Simpan Status
        </button>

        <div className="divider !my-4" />

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-red-500 transition hover:text-red-700"
        >
          <Trash2 className="h-3 w-3" /> Hapus pesanan ini
        </button>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus pesanan?"
        description={`Pesanan ${orderNumber} atas nama ${customerName} akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel={deleting ? "Menghapus..." : "Hapus Pesanan"}
        onClose={() => setConfirmOpen(false)}
        onConfirm={remove}
      />
    </>
  );
}
