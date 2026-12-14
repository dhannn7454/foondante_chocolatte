import {
  CheckCircle2,
  ChefHat,
  CircleCheck,
  Clock3,
  CreditCard,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  ReceiptText,
  StickyNote,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import type { OrderStatus, OrderWithItems } from "@/lib/types";
import {
  cn,
  formatDate,
  formatDateTime,
  formatIDR,
  formatPhoneDisplay,
  formatTime,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_META,
  STATUS_META,
  whatsappLink,
} from "@/lib/utils";
import { ReceiptDownloadButton } from "./receipt-download-button";

const STATUS_ICON: Record<OrderStatus, typeof Clock3> = {
  awaiting_payment: Clock3,
  paid: Wallet,
  processing: ChefHat,
  baking: ChefHat,
  ready: PackageCheck,
  completed: CheckCircle2,
  cancelled: Clock3,
};

const FLOW: OrderStatus[] = [
  "awaiting_payment",
  "paid",
  "processing",
  "baking",
  "ready",
  "completed",
];

export function OrderReceipt({
  order,
  whatsapp,
  showSuccessNote = false,
}: {
  order: OrderWithItems;
  whatsapp?: string;
  showSuccessNote?: boolean;
}) {
  const meta = STATUS_META[order.status];
  const paymentMeta = PAYMENT_STATUS_META[order.payment_status];
  const activeIndex = FLOW.indexOf(order.status);
  const StatusIcon = STATUS_ICON[order.status];
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <article className="overflow-hidden rounded-3xl border border-cocoa-100 bg-white shadow-card">
      <div className="relative border-b border-cocoa-100 bg-cream-100/70 px-5 py-6 sm:px-7">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            {showSuccessNote && (
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-sage-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-sage-600">
                <CircleCheck className="h-3.5 w-3.5" /> Pesanan tersimpan
              </div>
            )}
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-400">
              Nomor Pesanan
            </p>
            <h2 className="mt-1 font-display text-3xl tracking-tight text-cocoa-950 sm:text-4xl">
              {order.order_number}
            </h2>
            <p className="mt-2 text-[11px] text-cocoa-400">
              Dibuat {formatDateTime(order.created_at)}
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span
              className={cn(
                "inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold ring-1",
                meta.className,
              )}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {meta.label}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold ring-1 ring-inset",
                paymentMeta.className,
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", paymentMeta.dot)} />
              {paymentMeta.label}
            </span>
          </div>
        </div>
        <p className="mt-3 max-w-xl text-xs leading-relaxed text-cocoa-500">{meta.description}</p>
      </div>

      {order.status !== "cancelled" && activeIndex >= 0 && (
        <div className="overflow-x-auto border-b border-cocoa-100 px-5 py-5 sm:px-7">
          <div className="flex min-w-[520px] items-start">
            {FLOW.map((status, index) => {
              const stepMeta = STATUS_META[status];
              const done = index <= activeIndex;
              return (
                <div key={status} className="flex flex-1 flex-col items-center text-center">
                  <div className="flex w-full items-center">
                    <span
                      className={cn(
                        "h-0.5 flex-1",
                        index === 0 ? "bg-transparent" : done ? "bg-cocoa-800" : "bg-cocoa-100",
                      )}
                    />
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition",
                        done
                          ? "bg-cocoa-800 text-cream-50"
                          : "border border-cocoa-200 bg-white text-cocoa-300",
                        index === activeIndex && "ring-4 ring-caramel-400/20",
                      )}
                    >
                      {index < activeIndex ? <CircleCheck className="h-3.5 w-3.5" /> : index + 1}
                    </span>
                    <span
                      className={cn(
                        "h-0.5 flex-1",
                        index === FLOW.length - 1
                          ? "bg-transparent"
                          : index < activeIndex
                            ? "bg-cocoa-800"
                            : "bg-cocoa-100",
                      )}
                    />
                  </div>
                  <span
                    className={cn(
                      "mt-2 px-0.5 text-[9px] font-semibold uppercase tracking-[0.02em]",
                      done ? "text-cocoa-700" : "text-cocoa-300",
                    )}
                  >
                    {stepMeta.short}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-5 border-b border-cocoa-100 px-5 py-6 sm:grid-cols-2 sm:px-7">
        <div className="space-y-3.5">
          <div className="flex items-start gap-3">
            <ReceiptText className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Pelanggan</p>
              <p className="mt-0.5 text-sm font-semibold text-cocoa-900">{order.customer_name}</p>
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-cocoa-500">
                <Phone className="h-3 w-3" /> {formatPhoneDisplay(order.customer_phone)}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Dibutuhkan pada</p>
              <p className="mt-0.5 text-sm font-semibold text-cocoa-900">
                {formatDate(order.needed_date)}
              </p>
              <p className="mt-0.5 text-xs text-cocoa-500">Pukul {formatTime(order.needed_time)} WIB</p>
            </div>
          </div>
        </div>
        <div className="space-y-3.5">
          <div className="flex items-start gap-3">
            {order.delivery_method === "delivery" ? (
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
            ) : (
              <Store className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
            )}
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">
                {order.delivery_method === "delivery" ? "Pengantaran" : "Pengambilan"}
              </p>
              {order.delivery_method === "delivery" ? (
                <>
                  <p className="mt-0.5 text-sm font-semibold text-cocoa-900">{order.recipient_name}</p>
                  <p className="mt-0.5 text-xs text-cocoa-500">{formatPhoneDisplay(order.recipient_phone)}</p>
                  <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-cocoa-500">
                    <MapPin className="mt-0.5 h-3 w-3 shrink-0" /> {order.delivery_address}
                  </p>
                  {order.delivery_notes ? (
                    <p className="mt-1 text-[11px] italic text-cocoa-400">Catatan: {order.delivery_notes}</p>
                  ) : null}
                </>
              ) : (
                <>
                  <p className="mt-0.5 text-sm font-semibold text-cocoa-900">Ambil di toko</p>
                  <p className="mt-0.5 text-xs text-cocoa-500">Alamat toko dikonfirmasi admin.</p>
                </>
              )}
            </div>
          </div>
          {order.notes ? (
            <div className="flex items-start gap-3">
              <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.14em] text-cocoa-400">Catatan</p>
                <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-cocoa-600">
                  {order.notes}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="border-b border-cocoa-100 px-5 py-5 sm:px-7">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl bg-cream-50 px-4 py-3">
            <CreditCard className="h-4 w-4 text-caramel-600" />
            <div>
              <p className="text-[9px] uppercase tracking-[0.14em] text-cocoa-400">Metode Pembayaran</p>
              <p className="text-xs font-semibold text-cocoa-900">
                {PAYMENT_METHOD_LABEL[order.payment_method]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-cream-50 px-4 py-3">
            <Wallet className="h-4 w-4 text-caramel-600" />
            <div>
              <p className="text-[9px] uppercase tracking-[0.14em] text-cocoa-400">Status Pembayaran</p>
              <p className="text-xs font-semibold text-cocoa-900">{paymentMeta.label}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 py-6 sm:px-7">
        <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-400">
          Detail Produk
        </h3>
        <div className="mt-4 divide-y divide-cocoa-100">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-cocoa-900">{item.product_name}</p>
                <p className="mt-0.5 text-[11px] text-cocoa-400">
                  {item.quantity} × {formatIDR(item.unit_price)}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-cocoa-900">{formatIDR(item.subtotal)}</p>
            </div>
          ))}
        </div>

        <dl className="mt-5 space-y-2 border-t border-cocoa-100 pt-4 text-xs">
          <div className="flex justify-between gap-3 text-cocoa-500">
            <dt>Subtotal</dt>
            <dd className="font-semibold text-cocoa-800">{formatIDR(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3 text-cocoa-500">
            <dt>{order.delivery_method === "delivery" ? "Biaya Pengantaran" : "Pengambilan"}</dt>
            <dd className="font-semibold text-cocoa-800">
              {order.delivery_fee > 0 ? formatIDR(order.delivery_fee) : "Gratis"}
            </dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between gap-3 text-sage-700">
              <dt>Diskon Poin ({order.points_used} poin)</dt>
              <dd className="font-semibold">-{formatIDR(order.discount)}</dd>
            </div>
          )}
        </dl>

        <div className="mt-4 flex items-baseline justify-between rounded-2xl bg-cream-100 px-4 py-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cocoa-500">
            Grand Total
          </span>
          <span className="font-display text-3xl text-cocoa-950">{formatIDR(order.total)}</span>
        </div>
        <p className="mt-2 text-right text-[10px] text-cocoa-400">
          {itemCount} item · {order.points_earned} poin diperoleh
        </p>
      </div>

      <div className="flex flex-col items-start justify-between gap-3 border-t border-cocoa-100 bg-cream-50 px-5 py-4 sm:flex-row sm:items-center sm:px-7">
        <p className="text-[11px] leading-relaxed text-cocoa-500">
          Struk digital dapat diunduh sebagai PDF dan disimpan untuk keperluan kamu.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <ReceiptDownloadButton order={order} />
          {whatsapp && (
            <a
              href={whatsappLink(
                whatsapp,
                `Halo Fondante, saya ingin menanyakan pesanan ${order.order_number} atas nama ${order.customer_name}.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary btn-sm shrink-0"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
