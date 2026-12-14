import type { Metadata } from "next";
import { getRepository } from "@/lib/data";
import { requireCustomer } from "@/lib/customer-auth";
import { CheckoutForm } from "@/components/shop/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Selesaikan pesanan dessert Fondante.Chocolate.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const customer = await requireCustomer("/checkout");
  const repo = await getRepository();
  const [products, settings] = await Promise.all([repo.getProducts(true), repo.getSettings()]);
  return (
    <CheckoutForm
      products={products}
      customer={{
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        points: customer.points,
      }}
      settings={{
        delivery_fee: settings.delivery_fee,
        free_delivery_min: settings.free_delivery_min,
        bank_name: settings.bank_name,
        bank_account_number: settings.bank_account_number,
        bank_account_name: settings.bank_account_name,
        qris_note: settings.qris_note,
      }}
    />
  );
}
