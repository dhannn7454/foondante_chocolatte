import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUser, getDemoCredentials } from "@/lib/auth";
import { getCustomerUser } from "@/lib/customer-auth";
import { isSupabaseConfigured, isDemoMode } from "@/lib/data";
import { AuthShell } from "@/components/shop/auth-shell";
import { UnifiedLogin } from "@/components/shop/unified-login";

export const metadata: Metadata = {
  title: "Login Pelanggan & Admin",
  description:
    "Satu halaman login untuk pelanggan dan admin Fondanté Chocolate. Pelanggan diarahkan ke akun, admin ke dashboard.",
  robots: { index: false, follow: false },
};

function safeNext(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return "/account";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/account";
  return raw;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawTab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const initialTab = rawTab === "admin" ? "admin" : "customer";
  const nextPath = safeNext(params.next);

  const [customer, admin, adminDemo] = await Promise.all([
    getCustomerUser(),
    getAdminUser(),
    getDemoCredentials(),
  ]);

  if (initialTab === "admin" && admin) redirect("/admin");
  if (initialTab === "customer" && customer) redirect(nextPath);

  return (
    <AuthShell
      eyebrow="Masuk ke Fondanté"
      title={
        <>
          Satu pintu, <span className="italic text-caramel-600">dua peran.</span>
        </>
      }
      description="Pilih Pelanggan untuk memesan dan mengumpulkan poin, atau Admin untuk mengelola pesanan, produk, dan laporan toko."
      footer={
        <span>
          Pelanggan diarahkan ke halaman akun, admin diarahkan ke dashboard setelah login.
        </span>
      }
    >
      <UnifiedLogin
        initialTab={initialTab}
        nextPath={nextPath}
        googleEnabled={isSupabaseConfigured}
        demo={isDemoMode}
        adminDemo={adminDemo}
      />
    </AuthShell>
  );
}
