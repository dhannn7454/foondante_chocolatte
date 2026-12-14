"use server";

import { revalidatePath } from "next/cache";
import { getRepository } from "@/lib/data";
import { requireAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan. Silakan coba lagi.";
}

export async function saveCategoryAction(formData: FormData): Promise<ActionResult> {
  await requireAdmin();
  try {
    const id = String(formData.get("id") ?? "").trim();
    const name = String(formData.get("name") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const sortOrder = Number(String(formData.get("sort_order") ?? "0"));
    const isActive = String(formData.get("is_active") ?? "true") === "true";

    if (name.length < 2 || name.length > 40) {
      throw new Error("Nama kategori harus terdiri dari 2–40 karakter.");
    }
    if (description.length > 200) {
      throw new Error("Deskripsi kategori maksimal 200 karakter.");
    }
    if (!Number.isFinite(sortOrder) || sortOrder < 0 || sortOrder > 999) {
      throw new Error("Urutan kategori tidak valid.");
    }

    const repo = await getRepository();
    if (id) {
      await repo.updateCategory(id, {
        name,
        description,
        sort_order: Math.floor(sortOrder),
        is_active: isActive,
      });
    } else {
      await repo.createCategory({
        name,
        description,
        sort_order: Math.floor(sortOrder),
        is_active: isActive,
      });
    }

    revalidatePath("/");
    revalidatePath("/menu");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");
    return { ok: true, message: id ? "Kategori diperbarui." : "Kategori ditambahkan." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  try {
    const repo = await getRepository();
    await repo.deleteCategory(id);
    revalidatePath("/");
    revalidatePath("/menu");
    revalidatePath("/admin/products");
    revalidatePath("/admin/categories");
    return { ok: true, message: "Kategori dihapus. Produk terkait menjadi tanpa kategori." };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
