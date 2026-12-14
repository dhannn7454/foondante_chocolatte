"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, CheckCheck, Loader2, Package, Sparkles, Wallet } from "lucide-react";
import { markAllNotificationsReadAction } from "@/app/actions/account";
import type { Notification } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

const ICON = {
  order: Package,
  payment: Wallet,
  points: Sparkles,
  system: Bell,
} as const;

export function NotificationsPanel({ notifications }: { notifications: Notification[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const unread = notifications.filter((item) => !item.is_read).length;

  async function markAll() {
    if (loading || unread === 0) return;
    setLoading(true);
    await markAllNotificationsReadAction();
    setLoading(false);
    router.refresh();
  }

  return (
    <section id="notifications" className="admin-card scroll-mt-24">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-cocoa-900">Notifikasi</h2>
          <p className="mt-0.5 text-[11px] text-cocoa-400">
            {unread > 0 ? `${unread} notifikasi belum dibaca` : "Semua notifikasi sudah dibaca"}
          </p>
        </div>
        <button
          type="button"
          onClick={markAll}
          disabled={loading || unread === 0}
          className="btn-secondary btn-sm whitespace-nowrap"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCheck className="h-3.5 w-3.5" />}
          Tandai dibaca
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-cream-50 p-6 text-center">
          <Bell className="mx-auto h-6 w-6 text-cocoa-300" />
          <p className="mt-2 text-xs font-medium text-cocoa-600">Belum ada notifikasi</p>
          <p className="mt-1 text-[10px] text-cocoa-400">
            Kabar pesanan dan poin kamu akan muncul di sini.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {notifications.slice(0, 8).map((item) => {
            const Icon = ICON[item.type] ?? Bell;
            return (
              <li
                key={item.id}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border p-3.5",
                  item.is_read
                    ? "border-cocoa-100 bg-white"
                    : "border-caramel-400/30 bg-caramel-400/[0.07]",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                    item.is_read ? "bg-cream-100 text-cocoa-500" : "bg-caramel-500/15 text-caramel-600",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-cocoa-900">{item.title}</p>
                    {!item.is_read && (
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel-500" />
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-cocoa-500">{item.body}</p>
                  <p className="mt-1 text-[9px] text-cocoa-400">{formatDateTime(item.created_at)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
