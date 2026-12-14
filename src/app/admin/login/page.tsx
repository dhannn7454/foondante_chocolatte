import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getAdminUser, getDemoCredentials } from "@/lib/auth";
import { isDemoMode } from "@/lib/mode";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/shop/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Masuk ke dashboard admin Fondante.Chocolate.",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const user = await getAdminUser();
  if (user) redirect("/admin");

  const demoCredentials = await getDemoCredentials();

  return (
    <div className="grid min-h-screen bg-cream-50 lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-cocoa-900 lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero.jpg"
          alt="Brownies Fondante"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950 via-cocoa-950/45 to-cocoa-900/20" />
        <div className="relative flex h-full flex-col justify-between p-10">
          <Logo dark />
          <div className="max-w-md">
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-caramel-400">
              Behind the counter
            </p>
            <h2 className="mt-4 font-display text-5xl leading-[1.03] text-cream-50">
              Setiap pesanan punya cerita. <span className="italic text-caramel-300">Mulai dari sini.</span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-cream-300/70">
              Kelola pesanan, jaga kualitas produk, dan pastikan stok bahan selalu siap untuk batch
              berikutnya.
            </p>
            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] font-medium text-cream-200/80 backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-caramel-400" />
              Area terbatas · Fondante.Chocolate by Gungraka
            </div>
          </div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-cream-300/40">
            Handcrafted in Yogyakarta
          </p>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center justify-between p-5 sm:p-8">
          <div className="lg:hidden">
            <Logo compact />
          </div>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-2 text-[11px] font-medium text-cocoa-500 transition hover:text-cocoa-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke website
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 pb-12 sm:px-8">
          <LoginForm demoCredentials={demoCredentials} />
        </div>

        <div className="px-5 pb-6 text-center text-[9px] leading-relaxed text-cocoa-300 sm:px-8">
          {isDemoMode
            ? "Mode Demo · Data tersimpan di penyimpanan lokal server. Atur kredensial Supabase di .env untuk mode produksi."
            : "Koneksi aman melalui Supabase Authentication."}
        </div>
      </div>
    </div>
  );
}
