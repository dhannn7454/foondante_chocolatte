import { requireAdmin } from "@/lib/auth";
import { getRepository, isDemoMode } from "@/lib/data";
import { AdminShell } from "@/components/admin/admin-shell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const repo = await getRepository();
  let storeName = "Fondante.Chocolate by Gungraka";
  try {
    const settings = await repo.getSettings();
    storeName = settings.store_name;
  } catch {
    // Keep fallback store name when settings cannot be loaded.
  }

  return (
    <AdminShell admin={admin} storeName={storeName} demo={isDemoMode}>
      {children}
    </AdminShell>
  );
}
