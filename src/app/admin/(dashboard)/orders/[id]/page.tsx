import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  StickyNote,
  UserRound,
} from "lucide-react";
import { getRepository } from "@/lib/data";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/status-badge";
import { OrderStatusPanel } from "@/components/admin/order-status-panel";
import { PaymentVerifyPanel } from "@/components/admin/payment-verify-panel";
import {
  cn,
  formatDate,
  formatDateTime,
  formatIDR,
  formatPhoneDisplay,
  formatTime,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_META,
  whatsappLink,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Order Detail" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminOrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  const repo = await getRepository();
  const order = await repo.getOrderById(id);
  if (!order) notFound();

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <PageHeader
        eyebrow="Order Detail"
        title={order.order_number}
        description={`Dibuat ${formatDateTime(order.created_at)} · terakhir diperbarui ${formatDateTime(order.updated_at)}`}
        action={
          <>
            <Link href="/admin/orders" className="btn-secondary btn-sm">
              <ArrowLeft className="h-3.5 w-3.5" /> Semua pesanan
            </Link>
            <a
              href={whatsappLink(
                order.customer_phone,
                `Halo ${order.customer_name}, kami dari Fondante.Chocolate ingin mengonfirmasi pesanan ${order.order_number}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="btn-primary btn-sm"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Hubungi Pelanggan
            </a>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.55fr_0.85fr] xl:items-start">
        <div className="space-y-6">
          <section className="admin-card">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-cocoa-900">Informasi Pelanggan</h2>
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-100 text-cocoa-600">
                  <UserRound className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Nama</p>
                  <p className="mt-0.5 text-sm font-semibold text-cocoa-900">{order.customer_name}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-100 text-cocoa-600">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">WhatsApp</p>
                  <a
                    href={whatsappLink(order.customer_phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 block text-sm font-semibold text-cocoa-900 hover:text-caramel-600"
                  >
                    {formatPhoneDisplay(order.customer_phone)}
                  </a>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-100 text-cocoa-600">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Tanggal Dibutuhkan</p>
                  <p className="mt-0.5 text-sm font-semibold text-cocoa-900">{formatDate(order.needed_date)}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-100 text-cocoa-600">
                  <Clock3 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Waktu Dibutuhkan</p>
                  <p className="mt-0.5 text-sm font-semibold text-cocoa-900">{formatTime(order.needed_time)} WIB</p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-3 rounded-2xl bg-cream-100/70 p-4">
              <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
                  Catatan Pelanggan
                </p>
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-cocoa-600">
                  {order.notes || "Tidak ada catatan tambahan."}
                </p>
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-cocoa-900">Pengantaran & Pembayaran</h2>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset",
                  PAYMENT_STATUS_META[order.payment_status].className,
                )}
              >
                {PAYMENT_STATUS_META[order.payment_status].label}
              </span>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Metode</p>
                <p className="mt-0.5 text-sm font-semibold text-cocoa-900">
                  {order.delivery_method === "delivery" ? "Delivery" : "Pickup di Toko"}
                </p>
                {order.delivery_method === "delivery" ? (
                  <div className="mt-2 space-y-1 text-[11px] leading-relaxed text-cocoa-500">
                    <p className="font-medium text-cocoa-700">{order.recipient_name}</p>
                    <p>{formatPhoneDisplay(order.recipient_phone)}</p>
                    <p>{order.delivery_address}</p>
                    {order.delivery_notes ? <p className="italic">Catatan: {order.delivery_notes}</p> : null}
                  </div>
                ) : (
                  <p className="mt-2 text-[11px] leading-relaxed text-cocoa-500">
                    Pelanggan mengambil pesanan langsung di toko.
                  </p>
                )}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Pembayaran</p>
                <p className="mt-0.5 text-sm font-semibold text-cocoa-900">
                  {PAYMENT_METHOD_LABEL[order.payment_method]}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-cocoa-500">
                  Subtotal {formatIDR(order.subtotal)} · Ongkir {formatIDR(order.delivery_fee)}
                  {order.discount > 0 ? ` · Diskon ${formatIDR(order.discount)}` : ""}
                </p>
                <p className="mt-1 text-[11px] text-cocoa-500">
                  Poin dipakai {order.points_used} · Poin diperoleh {order.points_earned}
                </p>
              </div>
            </div>
          </section>

          <section className="admin-card !p-0">
            <div className="flex items-center justify-between gap-3 border-b border-cocoa-100 px-5 py-4 sm:px-6">
              <h2 className="font-display text-2xl text-cocoa-900">Produk Dipesan</h2>
              <span className="rounded-full bg-cream-100 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-cocoa-500">
                {itemCount} item
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="data-table !min-w-[520px]">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Harga Satuan</th>
                    <th>Jumlah</th>
                    <th className="text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="font-medium text-cocoa-900">{item.product_name}</td>
                      <td className="text-xs text-cocoa-600">{formatIDR(item.unit_price)}</td>
                      <td className="text-xs text-cocoa-600">{item.quantity} item</td>
                      <td className="text-right text-xs font-semibold text-cocoa-900">
                        {formatIDR(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-cocoa-100 bg-cream-50 px-5 py-4 sm:px-6">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cocoa-500">
                Total Pesanan
              </span>
              <span className="font-display text-3xl text-cocoa-950">{formatIDR(order.total)}</span>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <PaymentVerifyPanel order={order} />

          <OrderStatusPanel
            orderId={order.id}
            orderNumber={order.order_number}
            customerName={order.customer_name}
            currentStatus={order.status}
          />

          <section className="rounded-3xl border border-cocoa-100 bg-white p-5 shadow-card">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-400">
              Ringkasan
            </h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-cocoa-400">Nomor pesanan</dt>
                <dd className="font-semibold text-cocoa-900">{order.order_number}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-cocoa-400">Jumlah item</dt>
                <dd className="font-medium text-cocoa-800">{itemCount}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-cocoa-400">Total</dt>
                <dd className="font-semibold text-cocoa-900">{formatIDR(order.total)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-cocoa-400">Status</dt>
                <dd><StatusBadge status={order.status} /></dd>
              </div>
            </dl>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream-50 p-3 text-[10px] leading-relaxed text-cocoa-400">
              <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
              Pengambilan/pengiriman dikonfirmasi langsung dengan pelanggan melalui WhatsApp.
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
