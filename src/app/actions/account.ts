"use server";

import { revalidatePath } from "next/cache";
import { getRepository } from "@/lib/data";
import { requireCustomer } from "@/lib/customer-auth";
import type { ActionResult } from "@/lib/types";

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const customer = await requireCustomer();
  const repo = await getRepository();
  await repo.markNotificationsRead(customer.id);
  revalidatePath("/account");
  revalidatePath("/");
  return { ok: true, message: "Semua notifikasi ditandai sudah dibaca." };
}

export async function markNotificationReadAction(
  notificationId: string,
): Promise<ActionResult> {
  const customer = await requireCustomer();
  const repo = await getRepository();
  await repo.markNotificationRead(customer.id, notificationId);
  revalidatePath("/account");
  revalidatePath("/");
  return { ok: true };
}
