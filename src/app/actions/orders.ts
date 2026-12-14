"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getRepository } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import { getCustomerUser, requireCustomer } from "@/lib/customer-auth";
import { isSupabaseConfigured } from "@/lib/mode";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ActionResult,
  CreateOrderPayload,
  DeliveryMethod,
  OrderStatus,
  OrderWithItems,
  PaymentMethod,
} from "@/lib/types";
import { isValidPhone, ORDER_STATUSES, todayISO } from "@/lib/utils";

interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  neededDate: string;
  neededTime: string;
  notes: string;
  deliveryMethod: DeliveryMethod;
  recipientName: string;
  recipientPhone: string;
  deliveryAddress: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
  pointsUsed: number;
  items: { productId: string; quantity: number }[];
}

const ALLOWED_PROOF_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_PROOF_SIZE = 3 * 1024 * 1024;

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan. Silakan coba lagi.";
}

export async function createOrderAction(
  input: CreateOrderInput,
): Promise<ActionResult<{ orderNumber: string; phone: string }>> {
  const customer = await getCustomerUser();
  if (!customer) {
    return { ok: false, message: "Silakan login terlebih dahulu untuk membuat pesanan." };
  }

  const name = input.customerName?.trim() || customer.name;
  const phone = input.customerPhone?.trim() || customer.phone;
  const notes = input.notes?.trim() ?? "";
  const deliveryMethod: DeliveryMethod =
    input.deliveryMethod === "delivery" ? "delivery" : "pickup";
  const paymentMethod: PaymentMethod = input.paymentMethod === "qris" ? "qris" : "transfer";
  const recipientName = input.recipientName?.trim() ?? "";
  const recipientPhone = input.recipientPhone?.trim() ?? "";
  const deliveryAddress = input.deliveryAddress?.trim() ?? "";
  const deliveryNotes = input.deliveryNotes?.trim() ?? "";

  if (name.length < 2 || name.length > 80) {
    return { ok: false, message: "Nama pelanggan harus terdiri dari 2–80 karakter." };
  }
  if (!isValidPhone(phone)) {
    return { ok: false, message: "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890." };
  }
  if (!input.neededDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.neededDate)) {
    return { ok: false, message: "Tanggal kebutuhan wajib dipilih." };
  }
  if (input.neededDate < todayISO()) {
    return { ok: false, message: "Tanggal kebutuhan tidak boleh di masa lalu." };
  }
  if (!input.neededTime || !/^\d{2}:\d{2}$/.test(input.neededTime)) {
    return { ok: false, message: "Waktu kebutuhan wajib dipilih." };
  }
  if (notes.length > 500) {
    return { ok: false, message: "Catatan maksimal 500 karakter." };
  }
  if (deliveryMethod === "delivery") {
    if (recipientName.length < 2 || recipientName.length > 80) {
      return { ok: false, message: "Nama penerima harus terdiri dari 2–80 karakter." };
    }
    if (!isValidPhone(recipientPhone)) {
      return { ok: false, message: "Nomor telepon penerima tidak valid." };
    }
    if (deliveryAddress.length < 10 || deliveryAddress.length > 300) {
      return { ok: false, message: "Alamat pengantaran harus 10–300 karakter." };
    }
    if (deliveryNotes.length > 300) {
      return { ok: false, message: "Catatan kurir maksimal 300 karakter." };
    }
  }

  const pointsUsed = Number.isFinite(input.pointsUsed) ? Math.max(0, Math.floor(input.pointsUsed)) : 0;

  const lines = Array.isArray(input.items) ? input.items : [];
  if (lines.length === 0) {
    return { ok: false, message: "Keranjang masih kosong." };
  }
  if (lines.length > 10) {
    return { ok: false, message: "Terlalu banyak jenis produk dalam satu pesanan." };
  }
  const uniqueIds = new Set(lines.map((line) => line.productId));
  if (uniqueIds.size !== lines.length) {
    return { ok: false, message: "Ada produk duplikat dalam keranjang." };
  }
  for (const line of lines) {
    if (!line.productId || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 50) {
      return { ok: false, message: "Jumlah produk tidak valid." };
    }
  }

  try {
    const repo = await getRepository();
    const products = await repo.getProducts(true);
    const productMap = new Map(products.map((product) => [product.id, product]));
    const validated = lines.map((line) => {
      const product = productMap.get(line.productId);
      if (!product) throw new Error("Ada produk yang tidak ditemukan.");
      if (!product.is_available || product.stock <= 0) {
        throw new Error(`${product.name} sedang tidak tersedia.`);
      }
      if (line.quantity > product.stock) {
        throw new Error(`Stok ${product.name} hanya tersisa ${product.stock}.`);
      }
      return { product_id: product.id, quantity: line.quantity };
    });

    const payload: CreateOrderPayload = {
      customer_id: customer.id,
      customer_name: name,
      customer_phone: phone,
      needed_date: input.neededDate,
      needed_time: input.neededTime,
      notes,
      delivery_method: deliveryMethod,
      recipient_name: deliveryMethod === "delivery" ? recipientName : "",
      recipient_phone: deliveryMethod === "delivery" ? recipientPhone : "",
      delivery_address: deliveryMethod === "delivery" ? deliveryAddress : "",
      delivery_notes: deliveryMethod === "delivery" ? deliveryNotes : "",
      payment_method: paymentMethod,
      points_used: pointsUsed,
      items: validated,
    };

    const result = await repo.createOrder(payload);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/account");
    return {
      ok: true,
      data: { orderNumber: result.orderNumber, phone },
      message: "Pesanan berhasil dibuat.",
    };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function lookupOrderAction(
  orderNumber: string,
  phone: string,
): Promise<ActionResult<OrderWithItems>> {
  const number = orderNumber?.trim().toUpperCase() ?? "";
  if (!number || !phone?.trim()) {
    return { ok: false, message: "Nomor pesanan dan nomor WhatsApp wajib diisi." };
  }
  if (!isValidPhone(phone)) {
    return { ok: false, message: "Nomor WhatsApp tidak valid." };
  }
  try {
    const repo = await getRepository();
    const order = await repo.getOrderForCustomer(number, phone);
    if (!order) {
      return {
        ok: false,
        message: "Pesanan tidak ditemukan. Periksa kembali nomor pesanan dan nomor WhatsApp.",
      };
    }
    return { ok: true, data: order };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

async function storePaymentProof(file: File, orderNumber: string): Promise<string> {
  if (!ALLOWED_PROOF_TYPES.includes(file.type)) {
    throw new Error("Bukti pembayaran harus berupa JPG, PNG, WEBP, atau PDF.");
  }
  if (file.size > MAX_PROOF_SIZE) {
    throw new Error("Ukuran bukti pembayaran maksimal 3 MB.");
  }

  if (!isSupabaseConfigured) {
    const buffer = Buffer.from(await file.arrayBuffer());
    return `data:${file.type};base64,${buffer.toString("base64")}`;
  }

  const supabase = await createSupabaseServerClient();
  const extension =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : file.type === "application/pdf"
          ? "pdf"
          : "jpg";
  const path = `proofs/${orderNumber}-${randomUUID().slice(0, 8)}.${extension}`;
  const { error } = await supabase.storage.from("payment-proofs").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
    contentType: file.type,
  });
  if (error) throw new Error(`Gagal mengunggah bukti pembayaran: ${error.message}`);
  const { data } = supabase.storage.from("payment-proofs").getPublicUrl(path);
  return data.publicUrl;
}

export async function submitPaymentProofAction(
  formData: FormData,
): Promise<ActionResult> {
  const customer = await requireCustomer();
  const orderId = String(formData.get("order_id") ?? "").trim();
  const file = formData.get("proof");
  if (!orderId) return { ok: false, message: "Pesanan tidak valid." };
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Pilih file bukti pembayaran terlebih dahulu." };
  }

  try {
    const repo = await getRepository();
    const order = await repo.getOrderById(orderId);
    if (!order || order.customer_id !== customer.id) {
      return { ok: false, message: "Pesanan tidak ditemukan pada akun kamu." };
    }
    const proofUrl = await storePaymentProof(file, order.order_number);
    await repo.submitPaymentProof(orderId, proofUrl);
    revalidatePath(`/order/${order.order_number}`);
    revalidatePath("/account");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    return { ok: true, message: "Bukti pembayaran terkirim. Menunggu verifikasi admin." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function verifyPaymentAction(
  orderId: string,
  approve: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  try {
    const repo = await getRepository();
    const order = await repo.getOrderById(orderId);
    await repo.verifyPayment(orderId, approve);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/admin/reports");
    revalidatePath("/account");
    if (order) revalidatePath(`/order/${order.order_number}`);
    return {
      ok: true,
      message: approve
        ? "Pembayaran diverifikasi. Stok dan poin telah diperbarui."
        : "Pembayaran ditolak dan pesanan dibatalkan.",
    };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function updateOrderStatusAction(
  orderId: string,
  status: OrderStatus,
): Promise<ActionResult> {
  await requireAdmin();
  if (!ORDER_STATUSES.includes(status) && status !== "cancelled") {
    return { ok: false, message: "Status pesanan tidak valid." };
  }
  try {
    const repo = await getRepository();
    const order = await repo.getOrderById(orderId);
    await repo.updateOrderStatus(orderId, status);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/account");
    if (order) revalidatePath(`/order/${order.order_number}`);
    return { ok: true, message: "Status pesanan diperbarui." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function deleteOrderAction(orderId: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const repo = await getRepository();
    await repo.deleteOrder(orderId);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/reports");
    return { ok: true, message: "Pesanan dihapus." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
