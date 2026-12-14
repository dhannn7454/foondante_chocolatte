import type { Metadata } from "next";
import { getRepository } from "@/lib/data";
import { getCustomerUser } from "@/lib/customer-auth";
import { CartView } from "@/components/shop/cart-view";

export const metadata: Metadata = {
  title: "Cart",
  description: "Keranjang belanja dessert Fondante.Chocolate.",
};

export default async function CartPage() {
  const repo = await getRepository();
  const [products, customer] = await Promise.all([
    repo.getProducts(true),
    getCustomerUser(),
  ]);
  return <CartView products={products} loggedIn={Boolean(customer)} />;
}
