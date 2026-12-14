import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  DeliveryMethod,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
} from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatIDR(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatProductPrice(
  product: Pick<Product, "price" | "price_unit">,
): string {
  const unit = product.price_unit?.trim();
  return unit ? `${formatIDR(product.price)} / ${unit}` : formatIDR(product.price);
}

export function formatDate(value: string): string {
  if (!value) return "-";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = dateOnly ? new Date(`${value}T00:00:00Z`) : new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: dateOnly ? "UTC" : "Asia/Jakarta",
  }).format(date);
}

export function formatDateTime(value: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function formatTime(value: string): string {
  if (!value) return "-";
  return value.slice(0, 5).replace(":", ".");
}

export function todayISO(): string {
  // Tanggal bisnis mengikuti WIB, bukan timezone server (produksi biasanya UTC).
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function normalizePhone(input: string): string {
  let digits = (input || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  return digits;
}

export function isValidPhone(input: string): boolean {
  return /^62\d{8,13}$/.test(normalizePhone(input));
}

export function formatPhoneDisplay(input: string): string {
  const digits = normalizePhone(input);
  if (!digits) return "-";
  const local = digits.startsWith("62") ? digits.slice(2) : digits;
  return `+62 ${local.replace(/(\d{3})(\d{4})(\d+)/, "$1-$2-$3")}`;
}

export function whatsappLink(phone: string, message?: string): string {
  const digits = normalizePhone(phone);
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export const ORDER_STATUSES: OrderStatus[] = [
  "awaiting_payment",
  "paid",
  "processing",
  "baking",
  "ready",
  "completed",
];

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "awaiting_payment",
  "paid",
  "processing",
  "baking",
  "ready",
];

export const STATUS_META: Record<
  OrderStatus,
  { label: string; short: string; className: string; dot: string; description: string }
> = {
  awaiting_payment: {
    label: "Menunggu Pembayaran",
    short: "Menunggu Bayar",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
    description: "Selesaikan pembayaran agar pesanan dapat kami proses.",
  },
  paid: {
    label: "Pembayaran Berhasil",
    short: "Dibayar",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
    description: "Pembayaran terverifikasi. Pesanan menunggu diproses dapur.",
  },
  processing: {
    label: "Pesanan Diproses",
    short: "Diproses",
    className: "bg-sky-50 text-sky-800 ring-sky-200",
    dot: "bg-sky-500",
    description: "Pesanan sudah diterima dapur dan mulai dijadwalkan.",
  },
  baking: {
    label: "Pesanan Sedang Dibuat",
    short: "Dibuat",
    className: "bg-violet-50 text-violet-800 ring-violet-200",
    dot: "bg-violet-500",
    description: "Brownies sedang dibuat fresh dengan bahan pilihan.",
  },
  ready: {
    label: "Siap Diambil / Dikirim",
    short: "Siap",
    className: "bg-teal-50 text-teal-800 ring-teal-200",
    dot: "bg-teal-500",
    description: "Pesanan siap diambil atau sedang dalam pengiriman.",
  },
  completed: {
    label: "Pesanan Selesai",
    short: "Selesai",
    className: "bg-stone-100 text-stone-700 ring-stone-200",
    dot: "bg-stone-500",
    description: "Pesanan telah diterima pelanggan. Terima kasih!",
  },
  cancelled: {
    label: "Dibatalkan",
    short: "Batal",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
    description: "Pesanan dibatalkan. Silakan hubungi kami bila perlu bantuan.",
  },
};

export const PAYMENT_STATUSES: PaymentStatus[] = [
  "unpaid",
  "pending_verification",
  "paid",
  "rejected",
];

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; short: string; className: string; dot: string }
> = {
  unpaid: {
    label: "Belum Dibayar",
    short: "Belum Bayar",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
  },
  pending_verification: {
    label: "Menunggu Verifikasi",
    short: "Verifikasi",
    className: "bg-sky-50 text-sky-800 ring-sky-200",
    dot: "bg-sky-500",
  },
  paid: {
    label: "Pembayaran Berhasil",
    short: "Lunas",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Pembayaran Ditolak",
    short: "Ditolak",
    className: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
  },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  transfer: "Transfer Bank",
  qris: "QRIS",
};

export const DELIVERY_METHOD_LABEL: Record<DeliveryMethod, string> = {
  pickup: "Ambil di Toko (Pickup)",
  delivery: "Diantar (Delivery)",
};

export function isLowStock(quantity: number, threshold: number): boolean {
  return quantity <= threshold;
}

// ── Loyalty points ──────────────────────────────────────────────────────────
// Setiap Rp10.000 belanja menghasilkan 1 poin. 1 poin bernilai Rp100 saat
// ditukar, dengan minimum penukaran 10 poin.
export const POINTS_EARN_RATE = 10_000;
export const POINT_REDEEM_VALUE = 100;
export const MIN_REDEEM_POINTS = 10;

export function pointsEarned(total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.floor(total / POINTS_EARN_RATE);
}

export function pointsToDiscount(points: number): number {
  const safe = Math.max(0, Math.floor(points));
  return safe * POINT_REDEEM_VALUE;
}

export function maxRedeemablePoints(availablePoints: number, amount: number): number {
  const byAmount = Math.floor(Math.max(0, amount) / POINT_REDEEM_VALUE);
  return Math.max(0, Math.min(Math.floor(availablePoints), byAmount));
}

export type MemberTier = {
  name: string;
  className: string;
  textClass: string;
  minSpent: number;
};

export function memberTier(totalSpent: number): MemberTier {
  if (totalSpent >= 2_000_000) {
    return {
      name: "Gold",
      className: "from-amber-200 via-caramel-400 to-amber-600",
      textClass: "text-amber-900",
      minSpent: 2_000_000,
    };
  }
  if (totalSpent >= 500_000) {
    return {
      name: "Silver",
      className: "from-cream-200 via-cream-300 to-cocoa-200",
      textClass: "text-cocoa-800",
      minSpent: 500_000,
    };
  }
  return {
    name: "Bronze",
    className: "from-cream-100 via-caramel-400/60 to-cocoa-300",
    textClass: "text-cocoa-800",
    minSpent: 0,
  };
}

export function effectiveAvailable(product: Pick<Product, "is_available" | "stock">): boolean {
  return product.is_available && product.stock > 0;
}

export function orderNumberDemo(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  const y = part("year");
  const m = part("month");
  const d = part("day");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `FND-${y}${m}${d}-${suffix}`;
}

export const PRODUCT_PLACEHOLDER = "/images/signature.jpg";

export function safeImageUrl(url: string | undefined | null): string {
  if (!url) return PRODUCT_PLACEHOLDER;
  return url;
}
