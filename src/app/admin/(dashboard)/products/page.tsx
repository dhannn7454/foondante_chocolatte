import type { Metadata } from "next";
import { getRepository } from "@/lib/data";
import { ProductsManager } from "@/components/admin/products-manager";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const repo = await getRepository();
  const [products, categories] = await Promise.all([
    repo.getProducts(true),
    repo.getCategories(),
  ]);
  return <ProductsManager products={products} categories={categories} />;
}
