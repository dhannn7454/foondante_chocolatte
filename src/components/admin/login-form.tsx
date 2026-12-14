"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2, LockKeyhole, Mail, Sparkles } from "lucide-react";
import { loginAction } from "@/app/actions/auth";

export function LoginForm({
  demoCredentials,
}: {
  demoCredentials: { email: string; password: string } | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const result = await loginAction(email, password);
      if (!result.ok) {
        setError(result.message);
        setLoading(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan saat masuk. Silakan coba lagi.");
      setLoading(false);
    }
  }

  function fillDemo() {
    if (!demoCredentials) return;
    setEmail(demoCredentials.email);
    setPassword(demoCredentials.password);
    setError("");
  }

  return (
    <div className="w-full max-w-md">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-caramel-600">
          Admin Dashboard
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-cocoa-950 sm:text-5xl">
          Selamat datang <span className="italic text-caramel-600">kembali.</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cocoa-500">
          Masuk untuk mengelola pesanan, produk, dan persediaan bahan baku Fondante.Chocolate.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="admin-email" className="label">Email Admin</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
            <input
              id="admin-email"
              type="email"
              className="field pl-11"
              placeholder="nama@fondante.id"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError("");
              }}
              autoComplete="username"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-password" className="label">Kata Sandi</label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa-300" />
            <input
              id="admin-password"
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

        <button type="submit" disabled={loading} className="btn-primary w-full py-4">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Memeriksa akses...
            </>
          ) : (
            <>
              Masuk ke Dashboard <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {demoCredentials && (
        <div className="mt-6 rounded-2xl border border-caramel-400/25 bg-caramel-400/[0.07] p-4">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" />
            <div className="flex-1">
              <p className="text-[11px] font-semibold text-cocoa-800">Mode Demo aktif</p>
              <p className="mt-1 text-[10px] leading-relaxed text-cocoa-500">
                Aplikasi berjalan tanpa Supabase. Gunakan akun demo untuk menguji seluruh fitur
                admin.
              </p>
              <dl className="mt-3 space-y-1 rounded-xl bg-white/70 px-3 py-2.5 text-[10px] text-cocoa-600">
                <div className="flex justify-between gap-3">
                  <dt className="text-cocoa-400">Email</dt>
                  <dd className="font-mono font-medium">{demoCredentials.email}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-cocoa-400">Sandi</dt>
                  <dd className="font-mono font-medium">{demoCredentials.password}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={fillDemo}
                className="mt-3 text-[10px] font-semibold text-caramel-600 underline underline-offset-4 hover:text-caramel-500"
              >
                Isi kredensial otomatis
              </button>
            </div>
          </div>
        </div>
      )}

      <p className="mt-6 text-[10px] leading-relaxed text-cocoa-400">
        Akses dashboard hanya untuk admin Fondante.Chocolate. Jika kamu kesulitan masuk, hubungi
        pemilik usaha untuk reset akses.
      </p>
    </div>
  );
}
