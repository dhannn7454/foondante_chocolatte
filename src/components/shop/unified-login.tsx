"use client";

import { useState } from "react";
import { ShieldCheck, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { CustomerLoginForm } from "./customer-login-form";
import { AdminLoginPanel } from "./admin-login-panel";

type LoginTab = "customer" | "admin";

export function UnifiedLogin({
  initialTab = "customer",
  nextPath,
  googleEnabled,
  demo,
  adminDemo,
}: {
  initialTab?: LoginTab;
  nextPath: string;
  googleEnabled: boolean;
  demo: boolean;
  adminDemo: { email: string; password: string } | null;
}) {
  const [tab, setTab] = useState<LoginTab>(initialTab);

  return (
    <div>
      <div
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-cocoa-100 bg-white p-1.5 shadow-sm"
        role="tablist"
        aria-label="Pilih jenis akun"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "customer"}
          onClick={() => setTab("customer")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition",
            tab === "customer"
              ? "bg-cocoa-800 text-cream-50 shadow-soft"
              : "text-cocoa-500 hover:bg-cream-100 hover:text-cocoa-800",
          )}
        >
          <UserRound className="h-3.5 w-3.5" /> Pelanggan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "admin"}
          onClick={() => setTab("admin")}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition",
            tab === "admin"
              ? "bg-cocoa-800 text-cream-50 shadow-soft"
              : "text-cocoa-500 hover:bg-cream-100 hover:text-cocoa-800",
          )}
        >
          <ShieldCheck className="h-3.5 w-3.5" /> Admin
        </button>
      </div>

      <div className="mt-6">
        {tab === "customer" ? (
          <CustomerLoginForm nextPath={nextPath} googleEnabled={googleEnabled} demo={demo} />
        ) : (
          <AdminLoginPanel demoCredentials={adminDemo} />
        )}
      </div>
    </div>
  );
}
