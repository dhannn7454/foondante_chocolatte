import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, LogIn, ReceiptText } from "lucide-react";
import { getRepository } from "@/lib/data";
import { getCustomerUser } from "@/lib/customer-auth";
import { OrderLookup } from "@/components/shop/order-lookup";
import { OrderReceipt } from "@/components/shop/order-receipt";
import { PaymentPanel } from "@/components/shop/payment-panel";
import { OrderTimeline } from "@/components/shop/order-timeline";
import { AutoRefresh } from "@/components/shop/auto-refresh";

interface PageProps {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ phone?: string | string[] }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `Pesanan ${decodeURIComponent(orderNumber)}`,
    description: "Detail pesanan dan pembayaran Fondante.Chocolate.",
    robots: { index: false, follow: false },
  };
}

export default async function OrderPage({ params, searchParams }: PageProps) {
  const { orderNumber } = await params;
  const query = await searchParams;
  const phoneParam = Array.isArray(query.phone) ? query.phone[0] : query.phone;
  const phone = phoneParam?.trim() ?? "";
  const number = decodeURIComponent(orderNumber).trim().toUpperCase();

  const repo = await getRepository();
  const [settings, customer] = await Promise.all([repo.getSettings(), getCustomerUser()]);

  let order = null;
  let lookupFailed = false;
  if (customer) {
    order = await repo.getOrderForCustomerAccount(number, customer.id);
  }
  if (!order && phone) {
    order = await repo.getOrderForCustomer(number, phone);
  }
  if (!order && (customer || phone)) lookupFailed = true;

  if (order) {
    const isOwner = Boolean(customer && order.customer_id === customer.id);
    const awaitingPayment = order.status === "awaiting_payment";

    return (
      <div className="container-page py-10 sm:py-14">
        <AutoRefresh intervalMs={20000} />
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage-500/10 text-sage-600">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <p className="eyebrow mt-5 justify-center">Terima kasih</p>
            <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-cocoa-950 sm:text-5xl">
              Pesananmu sudah <span className="italic text-caramel-600">kami terima.</span>
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cocoa-500">
              {awaitingPayment
                ? "Selesaikan pembayaran dan unggah bukti di bawah ini. Pesanan diproses setelah pembayaran diverifikasi admin."
                : "Pantau perkembangan pesanan dan notifikasi melalui halaman akun kamu."}
            </p>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
            <div className="space-y-6">
              <PaymentPanel
                order={order}
                settings={{
                  bank_name: settings.bank_name,
                  bank_account_number: settings.bank_account_number,
                  bank_account_name: settings.bank_account_name,
                  qris_note: settings.qris_note,
                }}
                canUpload={isOwner}
              />

              {!customer && (
                <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-cocoa-100 bg-white p-4 sm:flex-row sm:items-center">
                  <p className="text-[11px] leading-relaxed text-cocoa-500">
                    Login ke akun pemesan untuk upload bukti dan menerima notifikasi status pesanan.
                  </p>
                  <Link
                    href={`/login?next=${encodeURIComponent(`/order/${order.order_number}`)}`}
                    className="btn-primary btn-sm shrink-0"
                  >
                    <LogIn className="h-3.5 w-3.5" /> Login
                  </Link>
                </div>
              )}

              <OrderTimeline events={order.events ?? []} />

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                {customer ? (
                  <Link href="/account#orders" className="btn-primary">
                    <ReceiptText className="h-4 w-4" /> Pesanan Saya
                  </Link>
                ) : (
                  <Link href="/track" className="btn-primary">
                    <ReceiptText className="h-4 w-4" /> My Orders
                  </Link>
                )}
                <Link href="/menu" className="btn-secondary">
                  Pesan lagi <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <OrderReceipt order={order} whatsapp={settings.whatsapp} showSuccessNote={awaitingPayment} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="eyebrow justify-center">Konfirmasi Pesanan</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight text-cocoa-950 sm:text-5xl">
            {customer ? "Pesanan tidak ditemukan" : "Verifikasi pesananmu"}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-cocoa-500">
            {customer
              ? "Pesanan ini tidak terhubung dengan akun kamu. Pastikan nomor pesanan benar atau buka pesanan dari halaman akun."
              : lookupFailed
                ? "Detail pesanan tidak dapat ditampilkan. Periksa kembali nomor WhatsApp yang digunakan saat memesan."
                : "Masuk ke akun kamu atau masukkan nomor WhatsApp yang digunakan saat memesan untuk menampilkan detail pesanan ini."}
          </p>
          {!customer && (
            <Link
              href={`/login?next=${encodeURIComponent(`/order/${number}`)}`}
              className="btn-primary mt-6"
            >
              <LogIn className="h-4 w-4" /> Login ke Akun
            </Link>
          )}
        </div>

        <div className="mt-8">
          <OrderLookup defaultOrderNumber={number} whatsapp={settings.whatsapp} />
        </div>
      </div>
    </div>
  );
}
