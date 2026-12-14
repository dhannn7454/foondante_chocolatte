"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { googleLoginAction, registerCustomerAction } from "@/app/actions/customer-auth";
import { isValidPhone } from "@/lib/utils";
import { GoogleIcon } from "./google-icon";

export function CustomerRegisterForm({
  nextPath,
  googleEnabled,
}: {
  nextPath: string;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    if (form.name.trim().length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Format email tidak valid.");
      return;
    }
    if (!isValidPhone(form.phone)) {
      setError("Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.");
      return;
    }
    if (form.password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }

    setLoading(true);
    setError("");
    setInfo("");
    try {
      const result = await registerCustomerAction({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      if (!result.ok) {
        setError(result.message);
        setLoading(false);
        return;
      }
      if (result.message && result.message.toLowerCase().includes("konfirmasi")) {
        setInfo(result.message);
        setLoading(false);
        return;
      }
      router.replace(nextPath || "/account");
      router.refresh();
    } catch {
      setError("Pendaftaran gagal. Periksa koneksi lalu coba lagi.");
      setLoading(false);
    }
  }

  async function handleGoogle() {
    if (googleLoading) return;
    setError("");
    setInfo("");
    setGoogleLoading(true);
    try {
      const result = await googleLoginAction(window.location.origin);
      if (!result.ok) {
        setInfo(result.message);
        setGoogleLoading(false);
        return;
      }
      if (result.data?.url) {
        window.location.href = result.data.url;
        return;
      }
      setInfo("Login Google belum tersedia.");
      setGoogleLoading(false);
    } catch {
      setInfo("Login Google belum tersedia saat ini.");
      setGoogleLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="register-name" className="label">Nama Lengkap</label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
            <input
              id="register-name"
              className="field pl-11"
              placeholder="Nama lengkap"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
              autoComplete="name"
              maxLength={80}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="label">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
            <input
              id="register-email"
              type="email"
              className="field pl-11"
              placeholder="nama@email.com"
              value={form.email}
              onChange={(event) => update("email", event.target.value)}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-phone" className="label">Nomor WhatsApp</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
            <input
              id="register-phone"
              className="field pl-11"
              placeholder="0812 3456 7890"
              value={form.phone}
              onChange={(event) => update("phone", event.target.value)}
              inputMode="tel"
              autoComplete="tel"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="register-password" className="label">Kata Sandi</label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                className="field pl-11 pr-11"
                placeholder="Min. 8 karakter"
                value={form.password}
                onChange={(event) => update("password", event.target.value)}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-cocoa-400 transition hover:bg-cream-100 hover:text-cocoa-700"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="register-confirm" className="label">Ulangi Sandi</label>
            <input
              id="register-confirm"
              type={showPassword ? "text" : "password"}
              className="field"
              placeholder="Ulangi kata sandi"
              value={form.confirm}
              onChange={(event) => update("confirm", event.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[11px] leading-relaxed text-red-700">
            {error}
          </div>
        )}
        {info && (
          <div role="status" className="rounded-xl border border-sage-500/30 bg-sage-500/10 px-3.5 py-3 text-[11px] leading-relaxed text-sage-700">
            {info}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-4">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Membuat akun...
            </>
          ) : (
            <>
              Create Account <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-cocoa-100" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-400">
          atau
        </span>
        <span className="h-px flex-1 bg-cocoa-100" />
      </div>

      <button
        type="button"
        onClick={handleGoogle}
        disabled={googleLoading}
        className="btn-secondary w-full py-3.5"
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <GoogleIcon className="h-4 w-4" />
        )}
        Daftar dengan Google
      </button>
      {!googleEnabled && (
        <p className="mt-2 text-center text-[10px] text-cocoa-400">
          Login Google aktif otomatis setelah Supabase OAuth dikonfigurasi.
        </p>
      )}

      <p className="mt-6 text-center text-xs text-cocoa-500">
        Sudah punya akun?{" "}
        <Link
          href={`/login${nextPath && nextPath !== "/account" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
          className="font-semibold text-cocoa-800 underline underline-offset-4"
        >
          Login
        </Link>
      </p>
    </>
  );
}
