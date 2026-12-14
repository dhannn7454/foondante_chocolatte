import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomerUser } from "@/lib/customer-auth";
import { isSupabaseConfigured, isDemoMode } from "@/lib/data";
import { AuthShell } from "@/components/shop/auth-shell";
import { CustomerLoginForm } from "@/components/shop/customer-login-form";

export const metadata: Metadata = {
  title: "Login Customer",
  description: "Masuk ke akun Fondanté Chocolate untuk memesan dan mengumpulkan poin.",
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
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const customer = await getCustomerUser();
  const params = await searchParams;
  const nextPath = safeNext(params.next);
  if (customer) redirect(nextPath);

  return (
    <AuthShell
      eyebrow="Customer Account"
      title={
        <>
          Selamat datang <span className="italic text-caramel-600">kembali.</span>
        </>
      }
      description="Masuk untuk melanjutkan pesanan, melihat status, dan memakai poin member kamu."
      footer={
        <span>
          Dengan masuk, kamu bisa melanjutkan checkout tanpa mengisi data berulang kali.
        </span>
      }
    >
      <CustomerLoginForm
        nextPath={nextPath}
        googleEnabled={isSupabaseConfigured}
        demo={isDemoMode}
      />
    </AuthShell>
  );
}
