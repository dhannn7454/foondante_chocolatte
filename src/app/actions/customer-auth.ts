"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  getGoogleLoginUrl,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
  updateCustomerProfile,
} from "@/lib/customer-auth";
import type { ActionResult, Customer, RegisterCustomerInput, UpdateCustomerInput } from "@/lib/types";

export async function loginCustomerAction(
  email: string,
  password: string,
): Promise<ActionResult<{ email: string }>> {
  return loginCustomer(email, password);
}

export async function registerCustomerAction(
  input: RegisterCustomerInput,
): Promise<ActionResult<{ email: string }>> {
  return registerCustomer(input);
}

export async function logoutCustomerAction(): Promise<void> {
  await logoutCustomer();
  redirect("/");
}

export async function updateProfileAction(
  input: UpdateCustomerInput,
): Promise<ActionResult<Customer>> {
  const result = await updateCustomerProfile(input);
  if (result.ok) revalidatePath("/account");
  return result;
}

export async function googleLoginAction(
  origin: string,
): Promise<ActionResult<{ url: string }>> {
  return getGoogleLoginUrl(origin);
}
