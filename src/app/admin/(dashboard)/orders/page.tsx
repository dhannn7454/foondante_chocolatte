import type { Metadata } from "next";
import { getRepository } from "@/lib/data";
import { OrdersManager } from "@/components/admin/orders-manager";
import type { OrderStatus } from "@/lib/types";
import { ORDER_STATUSES } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

interface PageProps {
  searchParams: Promise<{ status?: string | string[] }>;
}

export default async function AdminOrdersPage({ searchParams }: PageProps) {
  const repo = await getRepository();
  const orders = await repo.getOrders();
  const query = await searchParams;
  const rawStatus = Array.isArray(query.status) ? query.status[0] : query.status;
  const initialStatus =
    rawStatus && ORDER_STATUSES.includes(rawStatus as OrderStatus) ? (rawStatus as OrderStatus) : "all";

  return <OrdersManager orders={orders} initialStatus={initialStatus} />;
}
