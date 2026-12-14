"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  ClipboardList,
  Eye,
  Loader2,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { deleteOrderAction, updateOrderStatusAction } from "@/app/actions/orders";
import type { OrderStatus, OrderWithItems } from "@/lib/types";
import {
  cn,
  formatDate,
  formatIDR,
  formatTime,
  ORDER_STATUSES,
  PAYMENT_STATUS_META,
  STATUS_META,
} from "@/lib/utils";
import { PageHeader } from "./page-header";
import { StatusBadge } from "./status-badge";
import { ConfirmDialog } from "./confirm-dialog";

type Filter = OrderStatus | "all";

function PaymentBadge({ status }: { status: OrderWithItems["payment_status"] }) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold ring-1 ring-inset",
        meta.className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.short}
    </span>
  );
}

export function OrdersManager({
  orders,
  initialStatus = "all",
}: {
  orders: OrderWithItems[];
  initialStatus?: Filter;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>(initialStatus);
  const [query, setQuery] = useState("");
  const [overrides, setOverrides] = useState<Record<string, OrderStatus>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OrderWithItems | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const viewOrders = useMemo(
    () =>
      orders.map((order) => ({
        ...order,
        status: overrides[order.id] ?? order.status,
      })),
    [orders, overrides],
  );

  const counts = useMemo(() => {
    const base = { all: viewOrders.length } as Record<Filter, number>;
    for (const status of [...ORDER_STATUSES, "cancelled" as const]) base[status] = 0;
    viewOrders.forEach((order) => {
      base[order.status] = (base[order.status] ?? 0) + 1;
    });
    return base;
  }, [viewOrders]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return viewOrders.filter((order) => {
      if (filter !== "all" && order.status !== filter) return false;
      if (!term) return true;
      return (
        order.order_number.toLowerCase().includes(term) ||
        order.customer_name.toLowerCase().includes(term) ||
        order.customer_phone.includes(term) ||
        order.items.some((item) => item.product_name.toLowerCase().includes(term))
      );
    });
  }, [viewOrders, filter, query]);

  async function changeStatus(order: OrderWithItems, next: OrderStatus) {
    if (next === order.status || updatingId) return;
    setUpdatingId(order.id);
    setFeedback(null);
    setOverrides((current) => ({ ...current, [order.id]: next }));
    const result = await updateOrderStatusAction(order.id, next);
    if (!result.ok) {
      setOverrides((current) => {
        const copy = { ...current };
        delete copy[order.id];
        return copy;
      });
      setFeedback({ kind: "error", text: result.message });
    } else {
      setFeedback({
        kind: "success",
        text: `${order.order_number} diperbarui menjadi "${STATUS_META[next].short}".`,
      });
      router.refresh();
    }
    setUpdatingId(null);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const result = await deleteOrderAction(deleteTarget.id);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.message });
      return;
    }
    setFeedback({ kind: "success", text: `Pesanan ${deleteTarget.order_number} dihapus.` });
    setDeleteTarget(null);
    router.refresh();
  }

  const filterOptions: { value: Filter; label: string }[] = [
    { value: "all", label: "Semua" },
    ...[...ORDER_STATUSES, "cancelled" as const].map((status) => ({
      value: status,
      label: STATUS_META[status].short,
    })),
  ];

  return (
    <>
      <PageHeader
        eyebrow="Orders Management"
        title="Pesanan"
        description="Pantau semua pesanan customer, perbarui status dapur, dan lihat detail kebutuhan pelanggan."
        action={
          <div className="flex items-center gap-2">
            {feedback && (
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="hidden text-[10px] text-cocoa-400 underline sm:inline"
              >
                tutup notifikasi
              </button>
            )}
          </div>
        }
      />

      {feedback && (
        <div
          role="status"
          className={cn(
            "mb-5 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs",
            feedback.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700",
          )}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Tutup">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="mb-5 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-2xl border border-cocoa-100 bg-white p-1.5 shadow-sm">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              className={cn(
                "shrink-0 rounded-xl px-3.5 py-2 text-[11px] font-semibold transition",
                filter === option.value
                  ? "bg-cocoa-800 text-cream-50"
                  : "text-cocoa-500 hover:bg-cream-100 hover:text-cocoa-800",
              )}
            >
              {option.label}
              <span
                className={cn(
                  "ml-1.5 rounded-full px-1.5 py-0.5 text-[9px]",
                  filter === option.value ? "bg-white/15 text-cream-100" : "bg-cream-100 text-cocoa-500",
                )}
              >
                {counts[option.value]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nomor, nama, WhatsApp..."
            className="field h-10 py-2 pl-10 text-xs"
            aria-label="Cari pesanan"
          />
        </div>
      </div>

      <div className="table-wrap">
        <div className="flex items-center justify-between gap-3 border-b border-cocoa-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-cocoa-900">Daftar Pesanan</h2>
            <p className="mt-0.5 text-[10px] text-cocoa-400">
              {filtered.length} dari {orders.length} pesanan
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream-100 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-cocoa-500">
            <ClipboardList className="h-3 w-3" /> Live data
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <ClipboardList className="mx-auto h-8 w-8 text-cocoa-300" />
            <p className="mt-3 text-sm font-medium text-cocoa-700">Tidak ada pesanan di filter ini</p>
            <p className="mt-1 text-xs text-cocoa-400">Coba ubah status atau kata kunci pencarian.</p>
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              className="btn-secondary btn-sm mt-4"
            >
              Tampilkan semua
            </button>
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pesanan</th>
                    <th>Pelanggan</th>
                    <th>Dibutuhkan</th>
                    <th className="hidden xl:table-cell">Produk</th>
                    <th>Total</th>
                    <th>Pembayaran</th>
                    <th>Status</th>
                    <th className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-semibold text-cocoa-900 hover:text-caramel-600"
                        >
                          {order.order_number}
                        </Link>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">{formatDate(order.created_at)}</p>
                      </td>
                      <td>
                        <p className="text-xs font-medium text-cocoa-800">{order.customer_name}</p>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">{order.customer_phone}</p>
                      </td>
                      <td>
                        <p className="text-xs text-cocoa-700">{formatDate(order.needed_date)}</p>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">{formatTime(order.needed_time)} WIB</p>
                      </td>
                      <td className="hidden xl:table-cell">
                        <p className="max-w-[170px] truncate text-xs text-cocoa-700">
                          {order.items.map((item) => `${item.product_name} ×${item.quantity}`).join(", ")}
                        </p>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} item
                        </p>
                      </td>
                      <td className="whitespace-nowrap text-xs font-semibold text-cocoa-900">
                        {formatIDR(order.total)}
                      </td>
                      <td>
                        <PaymentBadge status={order.payment_status} />
                      </td>
                      <td>
                        <div className="relative inline-flex items-center">
                          <select
                            value={order.status}
                            onChange={(event) => changeStatus(order, event.target.value as OrderStatus)}
                            disabled={updatingId === order.id}
                            aria-label={`Status pesanan ${order.order_number}`}
                            className={cn(
                              "h-8 cursor-pointer appearance-none rounded-full border border-cocoa-200 bg-white pl-3 pr-7 text-[10px] font-semibold text-cocoa-700 outline-none transition focus:border-caramel-400",
                              updatingId === order.id && "opacity-60",
                            )}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {STATUS_META[status].short}
                              </option>
                            ))}
                          </select>
                          {updatingId === order.id ? (
                            <Loader2 className="pointer-events-none absolute right-2 h-3 w-3 animate-spin text-cocoa-400" />
                          ) : (
                            <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-cocoa-400" />
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa-400 transition hover:bg-cream-100 hover:text-cocoa-800"
                            aria-label={`Lihat detail ${order.order_number}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(order)}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa-400 transition hover:bg-red-50 hover:text-red-600"
                            aria-label={`Hapus ${order.order_number}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-cocoa-100 md:hidden">
              {filtered.map((order) => (
                <article key={order.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/admin/orders/${order.id}`} className="text-sm font-bold text-cocoa-900">
                        {order.order_number}
                      </Link>
                      <p className="mt-0.5 text-[10px] text-cocoa-400">{formatDate(order.created_at)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge status={order.status} />
                      <PaymentBadge status={order.payment_status} />
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-cream-50 p-3 text-[10px]">
                    <div>
                      <p className="text-cocoa-400">Pelanggan</p>
                      <p className="mt-0.5 font-medium text-cocoa-800">{order.customer_name}</p>
                      <p className="text-cocoa-500">{order.customer_phone}</p>
                    </div>
                    <div>
                      <p className="text-cocoa-400">Dibutuhkan</p>
                      <p className="mt-0.5 font-medium text-cocoa-800">{formatDate(order.needed_date)}</p>
                      <p className="text-cocoa-500">{formatTime(order.needed_time)} WIB</p>
                    </div>
                    <div>
                      <p className="text-cocoa-400">Produk</p>
                      <p className="mt-0.5 font-medium text-cocoa-800">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} item
                      </p>
                    </div>
                    <div>
                      <p className="text-cocoa-400">Total</p>
                      <p className="mt-0.5 font-bold text-cocoa-900">{formatIDR(order.total)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="relative">
                      <select
                        value={order.status}
                        onChange={(event) => changeStatus(order, event.target.value as OrderStatus)}
                        disabled={updatingId === order.id}
                        aria-label={`Status pesanan ${order.order_number}`}
                        className="h-9 appearance-none rounded-full border border-cocoa-200 bg-white pl-3 pr-8 text-[10px] font-semibold text-cocoa-700 outline-none"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_META[status].short}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-cocoa-400" />
                    </div>
                    <div className="flex items-center gap-1">
                      <Link href={`/admin/orders/${order.id}`} className="btn-secondary btn-sm !px-3 !py-2">
                        <Eye className="h-3.5 w-3.5" /> Detail
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(order)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Hapus ${order.order_number}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus pesanan ini?"
        description={
          deleteTarget
            ? `Pesanan ${deleteTarget.order_number} atas nama ${deleteTarget.customer_name} akan dihapus permanen, termasuk detail produknya. Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        confirmLabel="Hapus Pesanan"
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
