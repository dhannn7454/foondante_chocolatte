import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type {
  ActionResult,
  Customer,
  RegisterCustomerInput,
  UpdateCustomerInput,
} from "./types";
import { isSupabaseConfigured } from "./mode";
import { getRepository } from "./data";
import {
  registerDemoCustomer,
  verifyDemoCustomer,
} from "./data/demo-store";
import { createSupabaseServerClient } from "./supabase/server";
import { isValidPhone, normalizePhone } from "./utils";

const COOKIE_NAME = "fondante_customer";
const MAX_AGE = 60 * 60 * 24 * 30;

interface DemoCustomerSession {
  cid: string;
  email: string;
  exp: number;
}

function secret(): string {
  return (
    process.env.DEMO_SESSION_SECRET ||
    "fondante-demo-secret-change-me-please-1234567890"
  );
}

function encode(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function signPayload(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function createToken(session: DemoCustomerSession): string {
  const payload = encode(JSON.stringify(session));
  return `${payload}.${signPayload(payload)}`;
}

function readToken(token: string | undefined): DemoCustomerSession | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = signPayload(payload);
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(providedBuffer, expectedBuffer)) return null;
  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as DemoCustomerSession;
    if (!session.cid || !session.exp || session.exp < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

async function setCustomerCookie(customer: Customer) {
  const store = await cookies();
  store.set(
    COOKIE_NAME,
    createToken({
      cid: customer.id,
      email: customer.email,
      exp: Date.now() + MAX_AGE * 1000,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
      path: "/",
      maxAge: MAX_AGE,
    },
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan. Silakan coba lagi.";
}

export async function getCustomerUser(): Promise<Customer | null> {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      const repo = await getRepository();
      const profile = await repo.getCustomerById(user.id);
      if (profile) return profile;
      return null;
    } catch {
      return null;
    }
  }

  const store = await cookies();
  const session = readToken(store.get(COOKIE_NAME)?.value);
  if (!session) return null;
  const repo = await getRepository();
  return repo.getCustomerById(session.cid);
}

export async function requireCustomer(nextPath?: string): Promise<Customer> {
  const customer = await getCustomerUser();
  if (!customer) {
    redirect(nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login");
  }
  return customer;
}

function validateRegistration(input: RegisterCustomerInput): string | null {
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim().toLowerCase() ?? "";
  if (name.length < 2 || name.length > 80) return "Nama harus terdiri dari 2–80 karakter.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Format email tidak valid.";
  if (!isValidPhone(input.phone)) {
    return "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.";
  }
  if (!input.password || input.password.length < 8) {
    return "Kata sandi minimal 8 karakter.";
  }
  return null;
}

export async function registerCustomer(
  input: RegisterCustomerInput,
): Promise<ActionResult<{ email: string }>> {
  const invalid = validateRegistration(input);
  if (invalid) return { ok: false, message: invalid };

  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  const phone = normalizePhone(input.phone);

  try {
    if (isSupabaseConfigured) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp({
        email,
        password: input.password,
        options: { data: { full_name: name, phone } },
      });
      if (error) {
        if (error.message.toLowerCase().includes("already")) {
          return { ok: false, message: "Email sudah terdaftar. Silakan login." };
        }
        return { ok: false, message: error.message };
      }
      if (!data.user) {
        return { ok: false, message: "Pendaftaran gagal. Silakan coba lagi." };
      }
      if (!data.session) {
        // Profil customer dibuat otomatis oleh trigger handle_new_user().
        return {
          ok: true,
          message: "Akun dibuat. Cek email untuk konfirmasi sebelum login.",
          data: { email },
        };
      }
      const { error: profileError } = await supabase.from("customers").upsert({
        id: data.user.id,
        name,
        email,
        phone,
        member_code: `FNDM-${randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`,
        points: 0,
        total_spent: 0,
        total_orders: 0,
        provider: "password",
        updated_at: new Date().toISOString(),
      });
      if (profileError) return { ok: false, message: profileError.message };
      return { ok: true, message: "Akun berhasil dibuat.", data: { email } };
    }

    const customer = await registerDemoCustomer({
      name,
      email,
      phone: input.phone,
      password: input.password,
    });
    await setCustomerCookie(customer);
    return { ok: true, message: "Akun berhasil dibuat.", data: { email } };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function loginCustomer(
  email: string,
  password: string,
): Promise<ActionResult<{ email: string }>> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return { ok: false, message: "Email dan kata sandi wajib diisi." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, message: "Format email tidak valid." };
  }

  try {
    if (isSupabaseConfigured) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error || !data.user) {
        return { ok: false, message: "Email atau kata sandi salah." };
      }
      const repo = await getRepository();
      const existing = await repo.getCustomerById(data.user.id);
      if (!existing) {
        await supabase.from("customers").upsert({
          id: data.user.id,
          name: String(data.user.user_metadata?.full_name ?? "Member Fondante"),
          email: cleanEmail,
          phone: String(data.user.user_metadata?.phone ?? ""),
          member_code: `FNDM-${randomUUID().replace(/-/g, "").slice(0, 6).toUpperCase()}`,
          provider: "password",
          updated_at: new Date().toISOString(),
        });
      }
      return { ok: true, data: { email: cleanEmail } };
    }

    const customer = await verifyDemoCustomer(cleanEmail, password);
    if (!customer) {
      return { ok: false, message: "Email atau kata sandi salah." };
    }
    await setCustomerCookie(customer);
    return { ok: true, data: { email: customer.email } };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function logoutCustomer(): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
  }
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function updateCustomerProfile(
  input: UpdateCustomerInput,
): Promise<ActionResult<Customer>> {
  const customer = await getCustomerUser();
  if (!customer) return { ok: false, message: "Silakan login terlebih dahulu." };
  const name = input.name?.trim() ?? "";
  if (name.length < 2 || name.length > 80) {
    return { ok: false, message: "Nama harus terdiri dari 2–80 karakter." };
  }
  if (!isValidPhone(input.phone)) {
    return { ok: false, message: "Nomor WhatsApp tidak valid." };
  }
  try {
    const repo = await getRepository();
    const updated = await repo.updateCustomerProfile(customer.id, {
      name,
      phone: input.phone,
    });
    return { ok: true, message: "Profil diperbarui.", data: updated };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}

export async function getGoogleLoginUrl(origin: string): Promise<ActionResult<{ url: string }>> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      message:
        "Login Google memerlukan konfigurasi Supabase OAuth. Untuk mode demo, gunakan email dan kata sandi.",
    };
  }
  try {
    const supabase = await createSupabaseServerClient();
    const base = process.env.NEXT_PUBLIC_SITE_URL?.trim() || origin;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${base}/auth/callback` },
    });
    if (error || !data.url) {
      return { ok: false, message: error?.message ?? "Gagal memulai login Google." };
    }
    return { ok: true, data: { url: data.url } };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
