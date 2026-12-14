"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  Loader2,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkles,
  Store,
  TriangleAlert,
  Truck,
  UserRound,
  Wallet,
} from "lucide-react";
import { createOrderAction } from "@/app/actions/orders";
import type { DeliveryMethod, PaymentMethod, Product } from "@/lib/types";
import {
  cn,
  formatIDR,
  formatProductPrice,
  isValidPhone,
  maxRedeemablePoints,
  pointsToDiscount,
  todayISO,
} from "@/lib/utils";
import { useCart } from "./cart-provider";
import { QuantityStepper } from "./quantity-stepper";

interface Props {
  products: Product[];
  customer: { name: string; email: string; phone: string; points: number };
  settings: {
    delivery_fee: number;
    free_delivery_min: number;
    bank_name: string;
    bank_account_number: string;
    bank_account_name: string;
    qris_note: string;
  };
}

export function CheckoutForm({ products, customer, settings }: Props) {
  const router = useRouter();
  const { items, ready, remove, setQuantity, clear } = useCart();
  const [form, setForm] = useState({
    name: customer.name,
    phone: customer.phone,
    date: "",
    time: "",
    notes: "",
    recipientName: customer.name,
    recipientPhone: customer.phone,
    address: "",
    deliveryNotes: "",
  });
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("pickup");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("transfer");
  const [usePoints, setUsePoints] = useState(false);
  const [pointsInput, setPointsInput] = useState("0");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );
  const lines = items.map((line) => ({ line, product: productMap.get(line.productId) }));
  const availableLines = lines.filter(
    (entry): entry is { line: (typeof items)[number]; product: Product } =>
      Boolean(entry.product && entry.product.is_available && entry.product.stock > 0),
  );
  const unavailable = lines.filter(
    (entry) => !entry.product || !entry.product.is_available || entry.product.stock <= 0,
  );
  const subtotal = availableLines.reduce(
    (sum, entry) => sum + entry.product.price * entry.line.quantity,
    0,
  );
  const count = availableLines.reduce((sum, entry) => sum + entry.line.quantity, 0);

  const deliveryFee =
    deliveryMethod === "delivery"
      ? settings.free_delivery_min > 0 && subtotal >= settings.free_delivery_min
        ? 0
        : settings.delivery_fee
      : 0;

  const maxPoints = maxRedeemablePoints(customer.points, subtotal + deliveryFee);
  const pointsUsed = usePoints
    ? Math.max(0, Math.min(maxPoints, Math.floor(Number(pointsInput) || 0)))
    : 0;
  const discount = pointsToDiscount(pointsUsed);
  const total = Math.max(0, subtotal + deliveryFee - discount);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (error) setError("");
  }

  function togglePoints() {
    setUsePoints((current) => {
      const next = !current;
      if (next) setPointsInput(String(maxPoints));
      else setPointsInput("0");
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("Masukkan nama pelanggan (minimal 2 karakter).");
      return;
    }
    if (!isValidPhone(form.phone)) {
      setError("Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.");
      return;
    }
    if (!form.date) {
      setError("Pilih tanggal dessert dibutuhkan.");
      return;
    }
    if (form.date < todayISO()) {
      setError("Tanggal kebutuhan tidak boleh di masa lalu.");
      return;
    }
    if (!form.time) {
      setError("Pilih waktu dessert dibutuhkan.");
      return;
    }
    if (deliveryMethod === "delivery") {
      if (form.recipientName.trim().length < 2) {
        setError("Masukkan nama penerima (minimal 2 karakter).");
        return;
      }
      if (!isValidPhone(form.recipientPhone)) {
        setError("Nomor telepon penerima tidak valid.");
        return;
      }
      if (form.address.trim().length < 10) {
        setError("Alamat pengantaran minimal 10 karakter.");
        return;
      }
    }
    if (availableLines.length === 0) {
      setError("Keranjang tidak memiliki produk yang tersedia.");
      return;
    }
    if (unavailable.length > 0) {
      setError("Hapus produk yang tidak tersedia sebelum membuat pesanan.");
      return;
    }
    if (usePoints && pointsUsed > maxPoints) {
      setError("Poin yang ditukar melebihi poin yang tersedia.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const result = await createOrderAction({
        customerName: form.name,
        customerPhone: form.phone,
        neededDate: form.date,
        neededTime: form.time,
        notes: form.notes,
        deliveryMethod,
        recipientName: form.recipientName,
        recipientPhone: form.recipientPhone,
        deliveryAddress: form.address,
        deliveryNotes: form.deliveryNotes,
        paymentMethod,
        pointsUsed,
        items: availableLines.map((entry) => ({
          productId: entry.product.id,
          quantity: entry.line.quantity,
        })),
      });
      if (!result.ok) {
        setError(result.message);
        setSubmitting(false);
        return;
      }
      clear();
      const orderNumber = result.data?.orderNumber ?? "";
      router.push(`/order/${encodeURIComponent(orderNumber)}`);
      router.refresh();
    } catch {
      setError("Pesanan gagal dibuat. Periksa koneksi lalu coba lagi.");
      setSubmitting(false);
    }
  }

  if (!ready) {
    return (
      <div className="container-page py-20">
        <div className="flex items-center justify-center gap-3 text-sm text-cocoa-400">
          <Loader2 className="h-4 w-4 animate-spin" /> Memuat checkout...
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container-page py-16 sm:py-24">
        <div className="card mx-auto max-w-lg px-8 py-14 text-center">
          <h1 className="font-display text-4xl text-cocoa-950">Belum ada pesanan untuk checkout</h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa-500">
            Keranjangmu masih kosong. Pilih dessert terlebih dahulu, lalu kembali ke halaman ini.
          </p>
          <Link href="/menu" className="btn-primary mt-7 px-7">
            Lihat Menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-12 sm:py-16">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 text-xs font-medium text-cocoa-400 transition hover:text-cocoa-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke keranjang
      </Link>
      <div className="mt-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1 className="mt-3 font-display text-5xl tracking-tight text-cocoa-950">Detail Pesanan</h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-cocoa-500">
            Lengkapi data pengantaran dan pilih metode pembayaran. Pesanan diproses setelah
            pembayaran diverifikasi.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-medium text-cocoa-600 shadow-sm">
          <ShieldCheck className="h-3.5 w-3.5 text-sage-600" /> Login sebagai {customer.email}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.85fr] lg:items-start">
        <div className="space-y-6">
          <section className="admin-card">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cocoa-800 text-xs font-bold text-cream-50">
                1
              </span>
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-cocoa-800">
                Informasi Pelanggan
              </h2>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="customer-name">
                  Nama Pelanggan <span className="text-red-500">*</span>
                </label>
                <input
                  id="customer-name"
                  className="field"
                  placeholder="Nama lengkap"
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  maxLength={80}
                  autoComplete="name"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="customer-phone">
                  Nomor WhatsApp <span className="text-red-500">*</span>
                </label>
                <input
                  id="customer-phone"
                  className="field"
                  placeholder="0812 3456 7890"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  inputMode="tel"
                  autoComplete="tel"
                  required
                />
              </div>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cocoa-800 text-xs font-bold text-cream-50">
                2
              </span>
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-cocoa-800">
                Metode Pengambilan
              </h2>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                {
                  value: "pickup" as DeliveryMethod,
                  icon: Store,
                  title: "Pickup",
                  text: "Ambil langsung di toko, tanpa biaya.",
                },
                {
                  value: "delivery" as DeliveryMethod,
                  icon: Truck,
                  title: "Delivery",
                  text: settings.delivery_fee > 0
                    ? `Diantar ke alamat, ongkir ${formatIDR(settings.delivery_fee)}.`
                    : "Diantar ke alamat.",
                },
              ].map((option) => {
                const active = deliveryMethod === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setDeliveryMethod(option.value);
                      if (error) setError("");
                    }}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border p-4 text-left transition",
                      active
                        ? "border-cocoa-800 bg-cocoa-800 text-cream-50 shadow-soft"
                        : "border-cocoa-100 bg-white text-cocoa-700 hover:border-cocoa-200 hover:bg-cream-50",
                    )}
                    aria-pressed={active}
                  >
                    <option.icon className={cn("mt-0.5 h-4 w-4 shrink-0", active ? "text-caramel-400" : "text-caramel-600")} />
                    <span>
                      <span className="block text-xs font-semibold">{option.title}</span>
                      <span className={cn("mt-0.5 block text-[10px] leading-relaxed", active ? "text-cream-300/70" : "text-cocoa-400")}>
                        {option.text}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {deliveryMethod === "delivery" && (
              <div className="mt-5 space-y-4 rounded-2xl border border-cocoa-100 bg-cream-50 p-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-cocoa-500">
                  <MapPin className="h-3.5 w-3.5 text-caramel-600" /> Alamat Pengantaran
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="recipient-name">Nama Penerima *</label>
                    <input
                      id="recipient-name"
                      className="field"
                      value={form.recipientName}
                      onChange={(event) => update("recipientName", event.target.value)}
                      maxLength={80}
                      required
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="recipient-phone">Telepon Penerima *</label>
                    <input
                      id="recipient-phone"
                      className="field"
                      value={form.recipientPhone}
                      onChange={(event) => update("recipientPhone", event.target.value)}
                      inputMode="tel"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="delivery-address">Alamat Lengkap *</label>
                  <textarea
                    id="delivery-address"
                    className="field min-h-[80px] resize-y"
                    placeholder="Jalan, nomor rumah, kelurahan, kecamatan, kota, patokan."
                    value={form.address}
                    onChange={(event) => update("address", event.target.value)}
                    maxLength={300}
                    required
                  />
                </div>
                <div>
                  <label className="label" htmlFor="delivery-notes">
                    Catatan untuk Kurir <span className="font-normal normal-case tracking-normal text-cocoa-400">(opsional)</span>
                  </label>
                  <input
                    id="delivery-notes"
                    className="field"
                    placeholder="Contoh: titip ke resepsionis, telepon saat tiba."
                    value={form.deliveryNotes}
                    onChange={(event) => update("deliveryNotes", event.target.value)}
                    maxLength={300}
                  />
                </div>
                {settings.free_delivery_min > 0 && (
                  <p className="text-[10px] leading-relaxed text-cocoa-400">
                    Gratis ongkir untuk belanja minimal {formatIDR(settings.free_delivery_min)}.
                  </p>
                )}
              </div>
            )}
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cocoa-800 text-xs font-bold text-cream-50">
                3
              </span>
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-cocoa-800">
                Jadwal Kebutuhan
              </h2>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="needed-date">
                  Tanggal Dibutuhkan <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
                  <input
                    id="needed-date"
                    type="date"
                    className="field pl-11"
                    value={form.date}
                    min={todayISO()}
                    onChange={(event) => update("date", event.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label" htmlFor="needed-time">
                  Waktu Dibutuhkan <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock3 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
                  <input
                    id="needed-time"
                    type="time"
                    className="field pl-11"
                    value={form.time}
                    onChange={(event) => update("time", event.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
            <div className="mt-5">
              <label className="label" htmlFor="order-notes">
                Catatan <span className="font-normal normal-case tracking-normal text-cocoa-400">(opsional)</span>
              </label>
              <textarea
                id="order-notes"
                className="field min-h-[90px] resize-y"
                placeholder="Contoh: mohon dipotong 9 bagian, tambahkan kartu ucapan."
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                maxLength={500}
              />
              <p className="mt-1.5 text-right text-[10px] text-cocoa-400">{form.notes.length}/500</p>
            </div>
          </section>

          <section className="admin-card">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cocoa-800 text-xs font-bold text-cream-50">
                4
              </span>
              <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-cocoa-800">
                Metode Pembayaran
              </h2>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                {
                  value: "transfer" as PaymentMethod,
                  icon: CreditCard,
                  title: "Transfer Bank",
                  text: `${settings.bank_name} · ${settings.bank_account_number}`,
                },
                {
                  value: "qris" as PaymentMethod,
                  icon: QrCode,
                  title: "QRIS",
                  text: "Scan QRIS, unggah bukti pembayaran.",
                },
              ].map((option) => {
                const active = paymentMethod === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setPaymentMethod(option.value)}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border p-4 text-left transition",
                      active
                        ? "border-cocoa-800 bg-cocoa-800 text-cream-50 shadow-soft"
                        : "border-cocoa-100 bg-white text-cocoa-700 hover:border-cocoa-200 hover:bg-cream-50",
                    )}
                    aria-pressed={active}
                  >
                    <option.icon className={cn("mt-0.5 h-4 w-4 shrink-0", active ? "text-caramel-400" : "text-caramel-600")} />
                    <span>
                      <span className="block text-xs font-semibold">{option.title}</span>
                      <span className={cn("mt-0.5 block text-[10px] leading-relaxed", active ? "text-cream-300/70" : "text-cocoa-400")}>
                        {option.text}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 rounded-xl bg-cream-100/70 px-3 py-2.5 text-[10px] leading-relaxed text-cocoa-500">
              Setelah pesanan dibuat, lakukan pembayaran lalu unggah bukti pada halaman pesanan.
              Admin akan memverifikasi sebelum pesanan diproses.
            </div>
          </section>

          <div className="flex items-start gap-3 rounded-2xl border border-cocoa-100 bg-white p-4 text-[11px] leading-relaxed text-cocoa-500">
            <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
            <p>
              Data akun dan alamat tersimpan agar pemesanan berikutnya lebih cepat. Kamu dapat
              melihat status dan notifikasi pesanan di halaman akun.
            </p>
          </div>
        </div>

        <aside className="card sticky top-24 overflow-hidden">
          <div className="border-b border-cocoa-100 bg-cream-100/60 px-5 py-4">
            <h2 className="font-display text-2xl text-cocoa-900">Ringkasan Pesanan</h2>
            <p className="mt-0.5 text-[11px] text-cocoa-400">{count} item · {availableLines.length} produk</p>
          </div>

          <div className="max-h-[280px] space-y-4 overflow-y-auto px-5 py-4">
            {availableLines.map(({ product, line }) => (
              <div key={product.id} className="flex gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-16 w-16 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-cocoa-900">{product.name}</p>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      className="text-[10px] text-cocoa-400 underline-offset-2 hover:text-red-600 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                  <p className="mt-0.5 text-[10px] text-cocoa-400">{formatProductPrice(product)}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <QuantityStepper
                      value={line.quantity}
                      min={1}
                      max={Math.max(1, Math.min(50, product.stock))}
                      size="sm"
                      onChange={(next) => setQuantity(product.id, next)}
                      label={`Jumlah ${product.name}`}
                    />
                    <p className="text-xs font-bold text-cocoa-900">
                      {formatIDR(product.price * line.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {unavailable.length > 0 && (
            <div className="mx-5 mb-2 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[10px] text-amber-800">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <p>Ada produk yang tidak tersedia. Hapus dari keranjang untuk melanjutkan.</p>
            </div>
          )}

          <div className="border-t border-cocoa-100 px-5 py-4">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between gap-3 text-cocoa-500">
                <span>Subtotal</span>
                <span className="font-semibold text-cocoa-800">{formatIDR(subtotal)}</span>
              </div>
              <div className="flex justify-between gap-3 text-cocoa-500">
                <span>Ongkir</span>
                <span className={cn("font-semibold", deliveryFee === 0 ? "text-sage-600" : "text-cocoa-800")}>
                  {deliveryMethod === "pickup"
                    ? "Gratis (pickup)"
                    : deliveryFee === 0
                      ? "Gratis ongkir"
                      : formatIDR(deliveryFee)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between gap-3 text-sage-700">
                  <span>Diskon poin ({pointsUsed} poin)</span>
                  <span className="font-semibold">-{formatIDR(discount)}</span>
                </div>
              )}
            </div>

            {customer.points > 0 && (
              <div className="mt-4 rounded-2xl border border-caramel-400/25 bg-caramel-400/[0.07] p-3.5">
                <button
                  type="button"
                  onClick={togglePoints}
                  className="flex w-full items-center justify-between gap-3 text-left"
                  aria-pressed={usePoints}
                >
                  <span className="flex items-center gap-2 text-[11px] font-semibold text-cocoa-800">
                    <Sparkles className="h-3.5 w-3.5 text-caramel-600" />
                    Tukar poin member
                  </span>
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full border",
                      usePoints ? "border-caramel-600 bg-caramel-600 text-cream-50" : "border-cocoa-300",
                    )}
                  >
                    {usePoints && <Check className="h-3 w-3" />}
                  </span>
                </button>
                <p className="mt-1 text-[10px] text-cocoa-500">
                  Kamu punya {customer.points} poin · maks {maxPoints} poin bisa dipakai.
                </p>
                {usePoints && (
                  <div className="mt-2.5 flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={maxPoints}
                      value={pointsInput}
                      onChange={(event) => setPointsInput(event.target.value)}
                      className="field h-9 flex-1 !py-1.5 text-xs"
                      aria-label="Jumlah poin yang ditukar"
                    />
                    <button
                      type="button"
                      onClick={() => setPointsInput(String(maxPoints))}
                      className="text-[10px] font-semibold text-caramel-600 underline underline-offset-2"
                    >
                      Maks
                    </button>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 flex items-baseline justify-between border-t border-cocoa-100 pt-4">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-500">Total Pembayaran</span>
              <span className="font-display text-3xl text-cocoa-950">{formatIDR(total)}</span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-[10px] text-cocoa-400">
              <Wallet className="h-3 w-3" /> Termasuk ongkir & diskon poin.
            </p>

            {error && (
              <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-relaxed text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || unavailable.length > 0 || availableLines.length === 0}
              className="btn-primary mt-5 w-full py-4 text-xs uppercase tracking-[0.16em]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Membuat pesanan...
                </>
              ) : (
                <>
                  Buat Pesanan & Bayar <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
            <p className="mt-3 text-center text-[10px] leading-relaxed text-cocoa-400">
              Pesanan berstatus “Menunggu Pembayaran” hingga bukti pembayaran diverifikasi admin.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
