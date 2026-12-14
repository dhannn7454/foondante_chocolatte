import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CheckCircle2,
  ChefHat,
  ClipboardList,
  Clock3,
  PackageCheck,
  Plus,
  TriangleAlert,
  Wallet,
  XCircle,
} from "lucide-react";
import { getRepository } from "@/lib/data";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  formatDate,
  formatIDR,
  formatTime,
  isLowStock,
  ORDER_STATUSES,
  STATUS_META,
} from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

export const metadata = { title: "Dashboard" };

const STAT_ICON = {
  awaiting_payment: Clock3,
  paid: Wallet,
  processing: ChefHat,
  baking: ChefHat,
  ready: PackageCheck,
  completed: CheckCircle2,
  cancelled: XCircle,
} as const;

export default async function AdminDashboardPage() {
  const repo = await getRepository();
  const [orders, inventory, settings] = await Promise.all([
    repo.getOrders(),
    repo.getInventory(),
    repo.getSettings(),
  ]);

  const counts = ORDER_STATUSES.reduce(
    (acc, status) => ({ ...acc, [status]: orders.filter((order) => order.status === status).length }),
    {} as Record<OrderStatus, number>,
  );

  const lowStock = inventory
    .filter((item) => {
      const threshold = item.low_stock_threshold || settings.low_stock_threshold;
      return isLowStock(item.quantity, threshold);
    })
    .sort((a, b) => a.quantity / (a.low_stock_threshold || 1) - b.quantity / (b.low_stock_threshold || 1));

  const recentOrders = orders.slice(0, 5);
  const revenue = orders
    .filter((order) => order.payment_status === "paid" && order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Ringkasan operasional Fondante.Chocolate hari ini — pesanan, status dapur, dan persediaan yang perlu perhatian."
        action={
          <>
            <Link href="/admin/products" className="btn-secondary btn-sm">
              <Plus className="h-3.5 w-3.5" /> Produk
            </Link>
            <Link href="/admin/orders" className="btn-primary btn-sm">
              Kelola Pesanan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Link
          href="/admin/orders"
          className="group relative overflow-hidden rounded-3xl bg-cocoa-900 p-5 text-cream-100 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <div className="grain absolute inset-0 opacity-25" aria-hidden />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cream-300/60">
                Total Pesanan
              </span>
              <ClipboardList className="h-4 w-4 text-caramel-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-cream-50">{orders.length}</p>
            <p className="mt-1 text-[10px] text-cream-300/50">Semua pesanan tercatat</p>
          </div>
        </Link>

        {ORDER_STATUSES.map((status) => {
          const meta = STATUS_META[status];
          const Icon = STAT_ICON[status];
          return (
            <Link
              key={status}
              href={`/admin/orders?status=${status}`}
              className="admin-card group transition hover:-translate-y-0.5 hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
                  {meta.label}
                </span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-full ${meta.className}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-4xl text-cocoa-950">{counts[status]}</p>
              <p className="mt-1 text-[10px] text-cocoa-400">{meta.description}</p>
            </Link>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-cocoa-100 bg-white px-5 py-4 shadow-card">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
              Nilai penjualan lunas
            </p>
            <p className="mt-1 font-display text-2xl text-cocoa-900">{formatIDR(revenue)}</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-emerald-700">
            Pembayaran terverifikasi
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-cocoa-100 bg-white px-5 py-4 shadow-card">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
              Bahan baku
            </p>
            <p className="mt-1 font-display text-2xl text-cocoa-900">{inventory.length} item</p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] ${
              lowStock.length > 0 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {lowStock.length > 0 ? `${lowStock.length} stok menipis` : "Stok aman"}
          </span>
        </div>
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <section className="admin-card !p-0">
          <div className="flex items-center justify-between gap-4 border-b border-cocoa-100 px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-display text-2xl text-cocoa-900">Pesanan Terbaru</h2>
              <p className="mt-0.5 text-[10px] text-cocoa-400">5 pesanan terakhir yang masuk</p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-cocoa-600 transition hover:text-caramel-600"
            >
              Lihat semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <ClipboardList className="mx-auto h-7 w-7 text-cocoa-300" />
              <p className="mt-3 text-sm font-medium text-cocoa-700">Belum ada pesanan</p>
              <p className="mt-1 text-xs text-cocoa-400">Pesanan baru dari pelanggan akan muncul di sini.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table !min-w-[620px]">
                <thead>
                  <tr>
                    <th>Pesanan</th>
                    <th>Pelanggan</th>
                    <th>Dibutuhkan</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <Link href={`/admin/orders/${order.id}`} className="font-semibold text-cocoa-900 hover:text-caramel-600">
                          {order.order_number}
                        </Link>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">{order.items.length} produk</p>
                      </td>
                      <td>
                        <p className="text-xs font-medium text-cocoa-800">{order.customer_name}</p>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">{order.customer_phone}</p>
                      </td>
                      <td>
                        <p className="text-xs text-cocoa-700">{formatDate(order.needed_date)}</p>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">{formatTime(order.needed_time)} WIB</p>
                      </td>
                      <td className="text-xs font-semibold text-cocoa-900">{formatIDR(order.total)}</td>
                      <td><StatusBadge status={order.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="admin-card">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-cocoa-900">Stok Menipis</h2>
                <p className="mt-0.5 text-[10px] text-cocoa-400">Bahan yang perlu segera ditambah</p>
              </div>
              <span className={`flex h-9 w-9 items-center justify-center rounded-full ${lowStock.length ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                <TriangleAlert className="h-4 w-4" />
              </span>
            </div>

            {lowStock.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-emerald-50/60 p-4 text-center">
                <p className="text-xs font-medium text-emerald-800">Semua stok dalam kondisi aman.</p>
                <p className="mt-1 text-[10px] text-emerald-700/70">Peringatan muncul saat stok menyentuh batas minimum.</p>
              </div>
            ) : (
              <ul className="mt-4 space-y-3">
                {lowStock.slice(0, 4).map((item) => {
                  const threshold = item.low_stock_threshold || settings.low_stock_threshold;
                  return (
                    <li key={item.id} className="rounded-2xl border border-amber-200/70 bg-amber-50/50 p-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-cocoa-900">{item.name}</p>
                          <p className="mt-0.5 text-[10px] text-cocoa-500">
                            Sisa {item.quantity} {item.unit} · minimum {threshold} {item.unit}
                          </p>
                        </div>
                        <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-amber-700">
                          {item.quantity <= 0 ? "Habis" : "Menipis"}
                        </span>
                      </div>
                      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-amber-100">
                        <div
                          className="h-full rounded-full bg-amber-500"
                          style={{
                            width: `${Math.max(4, Math.min(100, (item.quantity / Math.max(threshold, 1)) * 100))}%`,
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <Link href="/admin/inventory" className="btn-secondary btn-sm mt-4 w-full">
              <Boxes className="h-3.5 w-3.5" /> Kelola Inventory
            </Link>
          </section>

          <section className="rounded-3xl border border-cocoa-100 bg-white p-5 shadow-card">
            <h2 className="font-display text-2xl text-cocoa-900">Aksi Cepat</h2>
            <div className="mt-4 space-y-2">
              {[
                { href: "/admin/products", label: "Tambah / edit produk", icon: PackageCheck },
                { href: "/admin/orders", label: "Perbarui status pesanan", icon: ClipboardList },
                { href: "/admin/inventory", label: "Catat stok bahan baku", icon: Boxes },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl border border-cocoa-100 px-3.5 py-3 text-xs font-medium text-cocoa-700 transition hover:border-cocoa-200 hover:bg-cream-50"
                >
                  <item.icon className="h-4 w-4 text-caramel-600" />
                  {item.label}
                  <ArrowRight className="ml-auto h-3.5 w-3.5 text-cocoa-300" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
