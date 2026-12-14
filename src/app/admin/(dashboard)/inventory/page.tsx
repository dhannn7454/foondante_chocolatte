import type { Metadata } from "next";
import { getRepository } from "@/lib/data";
import { InventoryManager } from "@/components/admin/inventory-manager";

export const metadata: Metadata = { title: "Inventory" };

export default async function AdminInventoryPage() {
  const repo = await getRepository();
  const [inventory, settings] = await Promise.all([repo.getInventory(), repo.getSettings()]);
  return <InventoryManager inventory={inventory} defaultThreshold={settings.low_stock_threshold} />;
}
