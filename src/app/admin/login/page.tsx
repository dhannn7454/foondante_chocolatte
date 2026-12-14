import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/auth";

export const metadata = {
  title: "Admin Login · FONDANTÉ CHOCOLATE",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getAdminUser();
  if (admin) redirect("/admin");
  redirect("/login?tab=admin");
}
