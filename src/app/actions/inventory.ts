"use server";

import { revalidatePath } from "next/cache";
import { getRepository } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan. Silakan coba lagi.";
}

function parseInventory(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const quantity = Number(String(formData.get("quantity") ?? "").replace(",", "."));
  const unit = String(formData.get("unit") ?? "").trim();
  const threshold = Number(String(formData.get("low_stock_threshold") ?? "").replace(",", "."));

  if (name.length < 2 || name.length > 60) {
    throw new Error("Nama bahan baku harus terdiri dari 2–60 karakter.");
  }
  if (!Number.isFinite(quantity) || quantity < 0 || quantity > 1_000_000) {
    throw new Error("Jumlah stok tidak valid.");
  }
  if (!unit || unit.length > 20) {
    throw new Error("Satuan wajib diisi (contoh: gram, ml, butir).");
  }
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1_000_000) {
    throw new Error("Batas stok menipis tidak valid.");
  }

  return { name, quantity, unit, low_stock_threshold: threshold };
}

export async function saveInventoryAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const id = String(formData.get("id") ?? "").trim();
    const input = parseInventory(formData);
    const repo = await getRepository();
    if (id) {
      await repo.updateInventory(id, input);
    } else {
      await repo.createInventory(input);
    }
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    return { ok: true, message: id ? "Stok diperbarui." : "Bahan baku ditambahkan." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function deleteInventoryAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const repo = await getRepository();
    await repo.deleteInventory(id);
    revalidatePath("/admin/inventory");
    revalidatePath("/admin");
    return { ok: true, message: "Bahan baku dihapus." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
