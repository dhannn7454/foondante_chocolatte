import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomerUser } from "@/lib/customer-auth";
import { isSupabaseConfigured } from "@/lib/data";
import { AuthShell } from "@/components/shop/auth-shell";
import { CustomerRegisterForm } from "@/components/shop/customer-register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Buat akun member Fondanté Chocolate untuk memesan dan mengumpulkan poin.",
  robots: { index: false, follow: false },
};

function safeNext(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return "/account";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/account";
  return raw;
}

export default async function RegisterPage({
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
      eyebrow="Create Account"
      title={
        <>
          Mulai perjalanan <span className="italic text-caramel-600">manis kamu.</span>
        </>
      }
      description="Daftar sekali, lalu pesan lebih cepat. Dapatkan member card dan kumpulkan poin dari setiap transaksi."
      footer={
        <span>Data akun hanya digunakan untuk kebutuhan pesanan dan program member.</span>
      }
    >
      <CustomerRegisterForm nextPath={nextPath} googleEnabled={isSupabaseConfigured} />
    </AuthShell>
  );
}
