"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { Logo } from "./logo";
import { useCart } from "./cart-provider";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Our Menu" },
  { href: "/about", label: "About Us" },
  { href: "/track", label: "My Orders" },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({
  customer,
  unread = 0,
}: {
  customer: { name: string; points: number; member_code: string } | null;
  unread?: number;
}) {
  const pathname = usePathname();
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-cocoa-100/70 bg-cream-50/90 backdrop-blur-xl">
      <div className="container-page flex h-[76px] items-center justify-between gap-3">
        <Logo compact />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-medium text-cocoa-600 transition hover:bg-cocoa-50 hover:text-cocoa-900",
                isActive(pathname, item.href) && "text-cocoa-900",
              )}
            >
              {item.label}
              {isActive(pathname, item.href) && (
                <span className="absolute inset-x-4 -bottom-0.5 h-px bg-caramel-500" />
              )}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {customer ? (
            <Link
              href="/account#notifications"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-cocoa-200 bg-white/70 text-cocoa-700 transition hover:bg-white"
              aria-label={unread > 0 ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-caramel-500 px-1 text-[10px] font-bold text-cream-50 ring-2 ring-cream-50">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
          ) : null}

          <Link
            href="/cart"
            className="relative inline-flex h-11 items-center gap-2 rounded-full border border-cocoa-200 bg-white/70 px-3.5 text-sm font-semibold text-cocoa-800 transition hover:border-cocoa-300 hover:bg-white sm:px-4"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline" aria-hidden="true">Cart</span>
            {ready && count > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-cocoa-800 px-1 text-[10px] font-bold text-cream-50 ring-2 ring-cream-50"
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
            <span className="sr-only">
              {ready && count > 0 ? `Cart, ${count} item` : "Cart, kosong"}
            </span>
          </Link>

          {customer ? (
            <Link
              href="/account"
              className="hidden items-center gap-2 rounded-full bg-cocoa-800 py-2 pl-2 pr-4 text-sm font-semibold text-cream-50 shadow-soft transition hover:bg-cocoa-700 md:inline-flex"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cream-50/15 text-[11px] font-bold">
                {customer.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-[90px] truncate">{customer.name.split(" ")[0]}</span>
              <span className="rounded-full bg-caramel-500/25 px-2 py-0.5 text-[9px] font-bold text-cream-50">
                {customer.points} poin
              </span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden items-center gap-2 rounded-full bg-cocoa-800 px-5 py-3 text-sm font-semibold text-cream-50 shadow-soft transition hover:bg-cocoa-700 md:inline-flex"
            >
              <UserRound className="h-4 w-4" /> Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-cocoa-200 bg-white/70 text-cocoa-800 transition hover:bg-white lg:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden">
          <div className="fixed inset-0 top-[76px] z-30 bg-cocoa-900/20 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative z-40 border-t border-cocoa-100 bg-cream-50 px-5 pb-8 pt-4 shadow-soft">
            <nav className="flex flex-col" aria-label="Navigasi mobile">
              {[...NAV, { href: "/cart", label: "Cart" }].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between border-b border-cocoa-100/70 py-4 text-base font-medium text-cocoa-700",
                    isActive(pathname, item.href) && "text-cocoa-950",
                  )}
                >
                  {item.label}
                  {item.href === "/cart" && ready && count > 0 && (
                    <span className="rounded-full bg-cocoa-800 px-2 py-0.5 text-[10px] font-bold text-cream-50">
                      {count}
                    </span>
                  )}
                </Link>
              ))}
              <Link
                href={customer ? "/account" : "/login"}
                className="flex items-center justify-between border-b border-cocoa-100/70 py-4 text-base font-medium text-cocoa-700"
              >
                {customer ? `Akun · ${customer.points} poin` : "Login / Create Account"}
                {customer && unread > 0 && (
                  <span className="rounded-full bg-caramel-500 px-2 py-0.5 text-[10px] font-bold text-cream-50">
                    {unread}
                  </span>
                )}
              </Link>
            </nav>
            <Link
              href="/menu"
              className="btn-primary mt-6 w-full"
              onClick={() => setOpen(false)}
            >
              Order Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
