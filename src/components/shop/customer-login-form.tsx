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
  Sparkles,
} from "lucide-react";
import { googleLoginAction, loginCustomerAction } from "@/app/actions/customer-auth";
import { GoogleIcon } from "./google-icon";

export function CustomerLoginForm({
  nextPath,
  googleEnabled,
  demo,
}: {
  nextPath: string;
  googleEnabled: boolean;
  demo: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    setInfo("");
    try {
      const result = await loginCustomerAction(email, password);
      if (!result.ok) {
        setError(result.message);
        setLoading(false);
        return;
      }
      router.replace(nextPath || "/account");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat masuk. Silakan coba lagi.");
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

  function fillDemo() {
    setEmail("nadia@example.com");
    setPassword("customer123");
    setError("");
    setInfo("");
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="label">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
            <input
              id="login-email"
              type="email"
              className="field pl-11"
              placeholder="nama@email.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError("");
              }}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className="label">Kata Sandi</label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              className="field px-11"
              placeholder="••••••••"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (error) setError("");
              }}
              autoComplete="current-password"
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

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-[11px] leading-relaxed text-red-700">
            {error}
          </div>
        )}
        {info && (
          <div role="status" className="rounded-xl border border-caramel-400/30 bg-caramel-400/10 px-3.5 py-3 text-[11px] leading-relaxed text-cocoa-700">
            {info}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full py-4">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Memeriksa akun...
            </>
          ) : (
            <>
              Masuk <ArrowRight className="h-4 w-4" />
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
        Login with Google
      </button>
      {!googleEnabled && (
        <p className="mt-2 text-center text-[10px] text-cocoa-400">
          Login Google aktif otomatis setelah Supabase OAuth dikonfigurasi.
        </p>
      )}

      {demo && (
        <div className="mt-5 rounded-2xl border border-caramel-400/25 bg-caramel-400/[0.07] p-4">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
            <div className="flex-1">
              <p className="text-[11px] font-semibold text-cocoa-800">Akun demo customer</p>
              <dl className="mt-2 space-y-1 rounded-xl bg-white/70 px-3 py-2.5 text-[10px] text-cocoa-600">
                <div className="flex justify-between gap-3">
                  <dt className="text-cocoa-400">Email</dt>
                  <dd className="font-mono font-medium">nadia@example.com</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-cocoa-400">Sandi</dt>
                  <dd className="font-mono font-medium">customer123</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={fillDemo}
                className="mt-2.5 text-[10px] font-semibold text-caramel-600 underline underline-offset-4 hover:text-caramel-500"
              >
                Isi kredensial otomatis
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-cocoa-500">
        Belum punya akun?{" "}
        <Link
          href={`/register${nextPath && nextPath !== "/account" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
          className="font-semibold text-cocoa-800 underline underline-offset-4"
        >
          Create Account
        </Link>
      </p>
    </>
  );
}
