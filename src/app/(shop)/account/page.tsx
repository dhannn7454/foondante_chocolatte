import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, LogOut, ReceiptText, ShoppingBag, Wallet } from "lucide-react";
import { getRepository } from "@/lib/data";
import { requireCustomer } from "@/lib/customer-auth";
import { logoutCustomerAction } from "@/app/actions/customer-auth";
import type { OrderWithItems } from "@/lib/types";
import {
  cn,
  formatDate,
  formatIDR,
  formatTime,
  PAYMENT_STATUS_META,
  STATUS_META,
} from "@/lib/utils";
import { MemberCard } from "@/components/shop/member-card";
import { NotificationsPanel } from "@/components/shop/notifications-panel";
import { AccountProfileForm } from "@/components/shop/account-profile-form";
import { AutoRefresh } from "@/components/shop/auto-refresh";

export const metadata: Metadata = {
  title: "Akun Saya",
  description: "Member card, poin, notifikasi, dan riwayat pesanan Fondanté Chocolate.",
  robots: { index: false, follow: false },
};

function PaymentBadge({ order }: { order: OrderWithItems }) {
  const meta = PAYMENT_STATUS_META[order.payment_status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset",
        meta.className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />
      {meta.short}
    </span>
  );
}

export default async function AccountPage() {
  const customer = await requireCustomer("/account");
  const repo = await getRepository();
  const [orders, notifications] = await Promise.all([
    repo.getOrdersByCustomer(customer.id),
    repo.getNotifications(customer.id),
  ]);

  const totalSpent = orders
    .filter((order) => order.payment_status === "paid" && order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);
  const awaiting = orders.filter((order) => order.status === "awaiting_payment").length;

  return (
    <>
      <AutoRefresh intervalMs={30000} />
      <section className="hero-glow border-b border-cocoa-100/60">
        <div className="container-page py-10 sm:py-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Akun Saya</p>
              <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-cocoa-950 sm:text-5xl">
                Halo, <span className="italic text-caramel-600">{customer.name.split(" ")[0]}.</span>
              </h1>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-cocoa-500">
                Kelola member card, pantau notifikasi pesanan, dan lihat riwayat transaksi kamu.
              </p>
            </div>
            <form action={logoutCustomerAction}>
              <button type="submit" className="btn-secondary btn-sm">
                <LogOut className="h-3.5 w-3.5" /> Keluar
              </button>
            </form>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
            <MemberCard customer={customer} />

            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  icon: ShoppingBag,
                  label: "Total pesanan",
                  value: String(orders.length),
                },
                {
                  icon: Wallet,
                  label: "Total belanja",
                  value: formatIDR(totalSpent),
                },
                {
                  icon: ReceiptText,
                  label: "Poin aktif",
                  value: `${customer.points} poin`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col justify-between rounded-2xl border border-cocoa-100 bg-white p-4 shadow-card"
                >
                  <item.icon className="h-4 w-4 text-caramel-600" />
                  <div className="mt-4">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-cocoa-400">
                      {item.label}
                    </p>
                    <p className="mt-1 font-display text-lg leading-tight text-cocoa-900">
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {awaiting > 0 && (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-xs font-medium text-amber-900">
                {awaiting} pesanan menunggu pembayaran.
              </p>
              <Link href="#orders" className="text-[11px] font-semibold text-amber-900 underline underline-offset-2">
                Lihat pesanan
              </Link>
            </div>
          )}
        </div>
      </section>

      <div className="container-page grid gap-6 py-10 lg:grid-cols-[1.55fr_0.9fr] lg:items-start">
        <div className="space-y-6">
          <section id="orders" className="admin-card scroll-mt-24">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl text-cocoa-900">Pesanan Saya</h2>
                <p className="mt-0.5 text-[11px] text-cocoa-400">
                  Status pesanan diperbarui langsung oleh tim Fondanté.
                </p>
              </div>
              <Link href="/menu" className="btn-secondary btn-sm whitespace-nowrap">
                Pesan lagi <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-cream-50 p-8 text-center">
                <ShoppingBag className="mx-auto h-7 w-7 text-cocoa-300" />
                <p className="mt-3 text-sm font-medium text-cocoa-700">Belum ada pesanan</p>
                <p className="mt-1 text-xs text-cocoa-400">
                  Pesanan pertama kamu akan muncul di sini.
                </p>
                <Link href="/menu" className="btn-primary btn-sm mt-5">
                  Lihat Menu <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {orders.map((order) => {
                  const statusMeta = STATUS_META[order.status];
                  const items = order.items.reduce((sum, item) => sum + item.quantity, 0);
                  return (
                    <li
                      key={order.id}
                      className="rounded-2xl border border-cocoa-100 bg-white p-4 transition hover:border-cocoa-200 hover:shadow-soft"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/order/${order.order_number}`}
                              className="text-sm font-bold text-cocoa-900 hover:text-caramel-600"
                            >
                              {order.order_number}
                            </Link>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset",
                                statusMeta.className,
                              )}
                            >
                              <span className={cn("h-1.5 w-1.5 rounded-full", statusMeta.dot)} />
                              {statusMeta.short}
                            </span>
                            <PaymentBadge order={order} />
                          </div>
                          <p className="mt-1 text-[10px] text-cocoa-400">
                            {formatDate(order.created_at)} · {items} item · dibutuhkan{" "}
                            {formatDate(order.needed_date)} {formatTime(order.needed_time)} WIB
                          </p>
                          <p className="mt-1 truncate text-[11px] text-cocoa-500">
                            {order.items.map((item) => `${item.product_name} ×${item.quantity}`).join(", ")}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <p className="font-display text-lg text-cocoa-950">{formatIDR(order.total)}</p>
                          <Link
                            href={`/order/${order.order_number}`}
                            className={cn(
                              "btn-sm inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-semibold transition",
                              order.status === "awaiting_payment"
                                ? "bg-cocoa-800 text-cream-50 hover:bg-cocoa-700"
                                : "border border-cocoa-200 bg-white text-cocoa-700 hover:bg-cream-50",
                            )}
                          >
                            {order.status === "awaiting_payment" ? "Bayar / Detail" : "Detail"}
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <NotificationsPanel notifications={notifications} />
        </div>

        <div className="space-y-6">
          <AccountProfileForm customer={customer} />

          <section className="rounded-3xl border border-cocoa-100 bg-cocoa-900 p-5 text-cream-100 shadow-card">
            <h2 className="font-display text-2xl">Program Poin</h2>
            <ul className="mt-3 space-y-2.5 text-[11px] leading-relaxed text-cream-300/80">
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel-400" />
                Setiap Rp10.000 belanja menghasilkan 1 poin.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel-400" />
                1 poin bernilai Rp100 saat ditukar di checkout.
              </li>
              <li className="flex gap-2">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel-400" />
                Minimum penukaran 10 poin. Poin masuk setelah pembayaran diverifikasi.
              </li>
            </ul>
            <div className="mt-4 rounded-xl bg-white/[0.06] p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-cream-300/50">Poin kamu</p>
              <p className="mt-1 font-display text-3xl text-cream-50">{customer.points}</p>
              <p className="text-[10px] text-cream-300/60">≈ {formatIDR(customer.points * 100)} diskon</p>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
