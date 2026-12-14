import { CheckCircle2, Circle } from "lucide-react";
import type { OrderEvent } from "@/lib/types";
import { cn, formatDateTime, STATUS_META } from "@/lib/utils";

export function OrderTimeline({ events }: { events: OrderEvent[] }) {
  if (!events.length) return null;
  return (
    <section className="admin-card">
      <h2 className="font-display text-2xl text-cocoa-900">Riwayat Status</h2>
      <p className="mt-0.5 text-[11px] text-cocoa-400">
        Setiap perubahan status pesanan tercatat otomatis.
      </p>
      <ol className="mt-4 space-y-0">
        {events.map((event, index) => {
          const label =
            event.status === "payment"
              ? "Pembayaran"
              : STATUS_META[event.status]?.label ?? "Update pesanan";
          const last = index === events.length - 1;
          return (
            <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
              {!last && (
                <span className="absolute left-[11px] top-6 h-full w-px bg-cocoa-100" aria-hidden />
              )}
              <span
                className={cn(
                  "relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-4 ring-white",
                  last ? "bg-cocoa-800 text-cream-50" : "bg-cream-200 text-cocoa-500",
                )}
              >
                {last ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-2.5 w-2.5" />}
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold text-cocoa-900">{label}</p>
                  <p className="text-[9px] text-cocoa-400">{formatDateTime(event.created_at)}</p>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-cocoa-500">{event.note}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
