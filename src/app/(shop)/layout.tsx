import { SiteHeader } from "@/components/shop/site-header";
import { SiteFooter } from "@/components/shop/site-footer";
import { CartProvider } from "@/components/shop/cart-provider";
import { getCustomerUser } from "@/lib/customer-auth";
import { getRepository } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const customer = await getCustomerUser();
  let unread = 0;
  if (customer) {
    try {
      const repo = await getRepository();
      unread = await repo.getUnreadNotificationCount(customer.id);
    } catch {
      unread = 0;
    }
  }

  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <SiteHeader
          customer={
            customer
              ? {
                  name: customer.name,
                  points: customer.points,
                  member_code: customer.member_code,
                }
              : null
          }
          unread={unread}
        />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </CartProvider>
  );
}
