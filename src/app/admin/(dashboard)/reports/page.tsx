import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, CalendarRange, Printer, TrendingUp, Wallet } from "lucide-react";
import { getRepository } from "@/lib/data";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import type { OrderWithItems } from "@/lib/types";
import {
  cn,
  formatDate,
  formatDateTime,
  formatIDR,
  PAYMENT_STATUS_META,
  todayISO,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Sales Report" };

interface PageProps {
  searchParams: Promise<{ from?: string | string[]; to?: string | string[] }>;
}

function single(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function wibDate(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function PaymentBadge({ order }: { order: OrderWithItems }) {
  const meta = PAYMENT_STATUS_META[order.payment_status];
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

export default async function AdminReportsPage({ searchParams }: PageProps) {
  const repo = await getRepository();
  const orders = await repo.getOrders();
  const query = await searchParams;

  const defaultFrom = `${todayISO().slice(0, 7)}-01`;
  const rawFrom = single(query.from);
  const rawTo = single(query.to);
  const from = /^\d{4}-\d{2}-\d{2}$/.test(rawFrom) ? rawFrom : defaultFrom;
  const to = /^\d{4}-\d{2}-\d{2}$/.test(rawTo) ? rawTo : todayISO();
  const start = from <= to ? from : to;
  const end = from <= to ? to : from;

  const filtered = orders.filter((order) => {
    const day = wibDate(order.created_at);
    return day >= start && day <= end;
  });

  const paidOrders = filtered.filter(
    (order) => order.payment_status === "paid" && order.status !== "cancelled",
  );
  const totalSales = paidOrders.reduce((sum, order) => sum + order.total, 0);
  const totalItems = paidOrders.reduce(
    (sum, order) => sum + order.items.reduce((inner, item) => inner + item.quantity, 0),
    0,
  );
  const average = paidOrders.length > 0 ? Math.round(totalSales / paidOrders.length) : 0;
  const pendingPayment = filtered.filter((order) => order.payment_status !== "paid").length;

  return (
    <>
      <PageHeader
        eyebrow="Sales Report"
        title="Laporan Penjualan"
        description="Ringkasan transaksi dan detail pesanan berdasarkan periode. Total penjualan dihitung dari pesanan yang sudah dibayar."
        action={
          <Link href={`/admin/reports?from=${start}&to=${end}`} className="btn-secondary btn-sm no-print">
            <Printer className="h-3.5 w-3.5" /> Muat ulang
          </Link>
        }
      />

      <form method="get" className="admin-card no-print mb-6">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-500">
          <CalendarRange className="h-3.5 w-3.5 text-caramel-600" /> Filter Periode
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="report-from" className="label">Dari Tanggal</label>
            <input id="report-from" type="date" name="from" defaultValue={start} className="field" />
          </div>
          <div>
            <label htmlFor="report-to" className="label">Sampai Tanggal</label>
            <input id="report-to" type="date" name="to" defaultValue={end} className="field" />
          </div>
          <button type="submit" className="btn-primary btn-sm h-11">
            Terapkan
          </button>
        </div>
        <p className="mt-2 text-[10px] text-cocoa-400">
          Periode aktif: {formatDate(start)} – {formatDate(end)} (WIB).
        </p>
      </form>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-3xl bg-cocoa-900 p-5 text-cream-100 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-300/60">
              Total Penjualan
            </span>
            <TrendingUp className="h-4 w-4 text-caramel-400" />
          </div>
          <p className="mt-4 font-display text-3xl text-cream-50">{formatIDR(totalSales)}</p>
          <p className="mt-1 text-[10px] text-cream-300/50">Dari {paidOrders.length} transaksi lunas</p>
        </div>
        <div className="admin-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
              Jumlah Transaksi
            </span>
            <BarChart3 className="h-4 w-4 text-caramel-600" />
          </div>
          <p className="mt-3 font-display text-3xl text-cocoa-950">{paidOrders.length}</p>
          <p className="mt-1 text-[10px] text-cocoa-400">Pesanan dengan pembayaran lunas</p>
        </div>
        <div className="admin-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
              Rata-rata / Transaksi
            </span>
            <Wallet className="h-4 w-4 text-caramel-600" />
          </div>
          <p className="mt-3 font-display text-3xl text-cocoa-950">{formatIDR(average)}</p>
          <p className="mt-1 text-[10px] text-cocoa-400">{totalItems} item terjual</p>
        </div>
        <div className="admin-card">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
              Belum Lunas
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-semibold text-amber-800">
              Perlu tindak lanjut
            </span>
          </div>
          <p className="mt-3 font-display text-3xl text-amber-700">{pendingPayment}</p>
          <p className="mt-1 text-[10px] text-cocoa-400">Dari {filtered.length} pesanan pada periode</p>
        </div>
      </div>

      <div className="table-wrap">
        <div className="flex flex-col justify-between gap-2 border-b border-cocoa-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-cocoa-900">Detail Transaksi</h2>
            <p className="mt-0.5 text-[10px] text-cocoa-400">
              {filtered.length} pesanan pada periode {formatDate(start)} – {formatDate(end)}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-cream-100 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-cocoa-500">
            <BarChart3 className="h-3 w-3" /> Laporan penjualan
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <BarChart3 className="mx-auto h-8 w-8 text-cocoa-300" />
            <p className="mt-3 text-sm font-medium text-cocoa-700">Tidak ada transaksi pada periode ini</p>
            <p className="mt-1 text-xs text-cocoa-400">Ubah rentang tanggal untuk melihat data lain.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table !min-w-[980px]">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Tanggal</th>
                  <th>Produk</th>
                  <th>Qty</th>
                  <th className="text-right">Grand Total</th>
                  <th>Pembayaran</th>
                  <th>Status Pesanan</th>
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
                    </td>
                    <td>
                      <p className="text-xs font-medium text-cocoa-800">{order.customer_name}</p>
                      <p className="mt-0.5 text-[10px] text-cocoa-400">{order.customer_phone}</p>
                    </td>
                    <td className="whitespace-nowrap text-[11px] text-cocoa-600">
                      {formatDateTime(order.created_at)}
                    </td>
                    <td>
                      <p className="max-w-[220px] text-[11px] leading-relaxed text-cocoa-600">
                        {order.items.map((item) => `${item.product_name} ×${item.quantity}`).join(", ")}
                      </p>
                    </td>
                    <td className="text-xs font-semibold text-cocoa-800">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                    </td>
                    <td className="whitespace-nowrap text-right text-xs font-bold text-cocoa-900">
                      {formatIDR(order.total)}
                    </td>
                    <td>
                      <PaymentBadge order={order} />
                    </td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
