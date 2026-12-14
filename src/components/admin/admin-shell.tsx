"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Boxes,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Tags,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import type { AdminProfile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/shop/logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname.startsWith(href);
}

export function AdminShell({
  admin,
  storeName,
  demo,
  children,
}: {
  admin: AdminProfile;
  storeName: string;
  demo: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const current = NAV.find((item) => isActive(pathname, item.href));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto bg-cocoa-900 text-cream-200">
      <div className="px-6 pb-6 pt-7">
        <Logo dark compact />
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-cream-300/80">
          <ShoppingBag className="h-3 w-3" /> Admin Panel
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Navigasi admin">
        {NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition",
                active
                  ? "bg-cream-50 text-cocoa-900 shadow-soft"
                  : "text-cream-300/70 hover:bg-white/[0.06] hover:text-cream-50",
              )}
              aria-current={active ? "page" : undefined}
            >
              <item.icon className={cn("h-[18px] w-[18px]", active ? "text-caramel-600" : "text-cream-300/50")} />
              {item.label}
              {item.href === "/admin/orders" && !active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-caramel-400/70" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 rounded-xl px-2 py-2 text-[11px] font-medium text-cream-300/60 transition hover:text-cream-100"
        >
          <ExternalLink className="h-3.5 w-3.5" /> Lihat website
        </Link>

        <div className="rounded-2xl bg-white/[0.05] p-3.5">
          <p className="truncate text-xs font-semibold text-cream-100">{admin.full_name}</p>
          <p className="mt-0.5 truncate text-[10px] text-cream-300/50">{admin.email}</p>
          <form action={logoutAction} className="mt-3">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-cream-200 transition hover:bg-white/10"
            >
              <LogOut className="h-3 w-3" /> Keluar
            </button>
          </form>
        </div>

        {demo && (
          <p className="px-1 text-[9px] leading-relaxed text-caramel-400/80">
            Mode Demo · data tersimpan lokal. Hubungkan Supabase untuk produksi.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F1E9]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-cocoa-950/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] shadow-2xl">{sidebar}</div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-cocoa-800 shadow"
            aria-label="Tutup navigasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-30 border-b border-cocoa-100/80 bg-[#F6F1E9]/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cocoa-200 bg-white text-cocoa-700 lg:hidden"
                aria-label="Buka navigasi"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-cocoa-400">
                  Admin Panel
                </p>
                <h1 className="text-sm font-semibold text-cocoa-900">
                  {current?.label ?? "Dashboard"}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {demo && (
                <span className="hidden rounded-full border border-caramel-400/30 bg-caramel-400/10 px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-caramel-600 sm:inline-flex">
                  Mode Demo
                </span>
              )}
              <span className="hidden max-w-[180px] truncate text-[11px] text-cocoa-500 md:block">
                {storeName}
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cocoa-800 text-[11px] font-bold text-cream-50">
                {admin.full_name.slice(0, 1).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
