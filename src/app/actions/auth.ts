"use server";

import { redirect } from "next/navigation";
import { loginAdmin, logoutAdmin } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

export async function loginAction(
  email: string,
  password: string,
): Promise<ActionResult<{ email: string }>> {
  return loginAdmin(email, password);
}

export async function logoutAction(): Promise<void> {
  await logoutAdmin();
  redirect("/admin/login");
}
