import type { Metadata } from "next";
import { getRepository } from "@/lib/data";
import { CategoriesManager } from "@/components/admin/categories-manager";

export const metadata: Metadata = { title: "Master Category" };

export default async function AdminCategoriesPage() {
  const repo = await getRepository();
  const [categories, products] = await Promise.all([
    repo.getCategories(),
    repo.getProducts(true),
  ]);

  const counts: Record<string, number> = { __none__: 0 };
  for (const category of categories) counts[category.id] = 0;
  for (const product of products) {
    if (product.category_id && counts[product.category_id] !== undefined) {
      counts[product.category_id] += 1;
    } else {
      counts.__none__ += 1;
    }
  }

  return <CategoriesManager categories={categories} counts={counts} />;
}
