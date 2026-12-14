import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminProfile, ActionResult } from "./types";
import { isSupabaseConfigured } from "./mode";
import { createSupabaseServerClient } from "./supabase/server";
import { getDemoAdminProfile, verifyDemoAdmin } from "./data/demo-store";

const COOKIE_NAME = "fondante_admin";
const MAX_AGE = 60 * 60 * 8;

interface DemoSession {
  email: string;
  full_name: string;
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

function createToken(session: DemoSession): string {
  const payload = encode(JSON.stringify(session));
  return `${payload}.${signPayload(payload)}`;
}

function readToken(token: string | undefined): DemoSession | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = signPayload(payload);
  const providedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (providedBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(providedBuffer, expectedBuffer)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as DemoSession;
    if (!session.email || !session.exp || session.exp < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export async function getAdminUser(): Promise<AdminProfile | null> {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase
      .from("admins")
      .select("id,email,full_name")
      .eq("id", user.id)
      .maybeSingle();
    if (error || !data) return null;
    return {
      id: String(data.id),
      email: String(data.email ?? user.email ?? ""),
      full_name: String(data.full_name ?? "Admin"),
    };
  }

  const store = await cookies();
  const session = readToken(store.get(COOKIE_NAME)?.value);
  if (!session) return null;
  return {
    id: "demo-admin",
    email: session.email,
    full_name: session.full_name,
  };
}

export async function requireAdmin(): Promise<AdminProfile> {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function loginAdmin(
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

  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      return { ok: false, message: "Email atau kata sandi salah." };
    }
    const { data: admin, error: adminError } = await supabase
      .from("admins")
      .select("id,email,full_name")
      .eq("id", data.user.id)
      .maybeSingle();
    if (adminError || !admin) {
      await supabase.auth.signOut();
      return {
        ok: false,
        message: "Akun ini belum terdaftar sebagai admin. Hubungi pemilik usaha.",
      };
    }
    return { ok: true, data: { email: String(admin.email) } };
  }

  const profile = await verifyDemoAdmin(cleanEmail, password);
  if (!profile) {
    return { ok: false, message: "Email atau kata sandi salah." };
  }

  const store = await cookies();
  store.set(
    COOKIE_NAME,
    createToken({
      email: profile.email,
      full_name: profile.full_name,
      exp: Date.now() + MAX_AGE * 1000,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      // Mode demo aman dipakai di localhost http maupun deployment https.
      secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
      path: "/",
      maxAge: MAX_AGE,
    },
  );
  return { ok: true, data: { email: profile.email } };
}

export async function logoutAdmin(): Promise<void> {
  if (isSupabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getDemoCredentials() {
  if (isSupabaseConfigured) return null;
  const profile = await getDemoAdminProfile();
  return {
    email: profile.email,
    password: process.env.DEMO_ADMIN_PASSWORD?.trim() || "fondante123",
  };
}
