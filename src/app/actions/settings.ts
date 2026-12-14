"use server";

import { revalidatePath } from "next/cache";
import { getRepository } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";
import { isValidPhone, normalizePhone } from "@/lib/utils";

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan. Silakan coba lagi.";
}

export async function saveSettingsAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const storeName = String(formData.get("store_name") ?? "").trim();
    const whatsapp = String(formData.get("whatsapp") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const hours = String(formData.get("opening_hours") ?? "").trim();
    const threshold = Number(String(formData.get("low_stock_threshold") ?? ""));
    const deliveryFee = Number(String(formData.get("delivery_fee") ?? "0").replace(/[^\d]/g, ""));
    const freeDeliveryMin = Number(
      String(formData.get("free_delivery_min") ?? "0").replace(/[^\d]/g, ""),
    );
    const bankName = String(formData.get("bank_name") ?? "").trim();
    const bankAccountNumber = String(formData.get("bank_account_number") ?? "").trim();
    const bankAccountName = String(formData.get("bank_account_name") ?? "").trim();
    const qrisNote = String(formData.get("qris_note") ?? "").trim();

    if (storeName.length < 3 || storeName.length > 80) {
      throw new Error("Nama toko harus terdiri dari 3–80 karakter.");
    }
    if (!isValidPhone(whatsapp)) {
      throw new Error("Nomor WhatsApp tidak valid.");
    }
    if (address.length > 200) throw new Error("Alamat maksimal 200 karakter.");
    if (hours.length > 120) throw new Error("Jam operasional maksimal 120 karakter.");
    if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1_000_000) {
      throw new Error("Batas stok menipis tidak valid.");
    }
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0 || deliveryFee > 1_000_000) {
      throw new Error("Biaya pengantaran tidak valid.");
    }
    if (!Number.isFinite(freeDeliveryMin) || freeDeliveryMin < 0 || freeDeliveryMin > 100_000_000) {
      throw new Error("Minimum gratis ongkir tidak valid.");
    }
    if (bankName.length > 60) throw new Error("Nama bank maksimal 60 karakter.");
    if (bankAccountNumber.length > 40) throw new Error("Nomor rekening maksimal 40 karakter.");
    if (bankAccountName.length > 80) throw new Error("Nama pemilik rekening maksimal 80 karakter.");
    if (qrisNote.length > 200) throw new Error("Catatan QRIS maksimal 200 karakter.");

    const repo = await getRepository();
    await repo.updateSettings({
      store_name: storeName,
      whatsapp: normalizePhone(whatsapp),
      address,
      opening_hours: hours,
      low_stock_threshold: Math.round(threshold),
      delivery_fee: Math.round(deliveryFee),
      free_delivery_min: Math.round(freeDeliveryMin),
      bank_name: bankName,
      bank_account_number: bankAccountNumber,
      bank_account_name: bankAccountName,
      qris_note: qrisNote,
    });
    revalidatePath("/", "layout");
    revalidatePath("/checkout");
    return { ok: true, message: "Pengaturan berhasil disimpan." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
