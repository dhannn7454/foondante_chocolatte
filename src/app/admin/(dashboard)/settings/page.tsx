import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getRepository, isDemoMode } from "@/lib/data";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  const repo = await getRepository();
  const settings = await repo.getSettings();
  return <SettingsForm settings={settings} admin={admin} demo={isDemoMode} />;
}
