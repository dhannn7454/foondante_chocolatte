import type { OrderStatus } from "@/lib/types";
import { cn, STATUS_META } from "@/lib/utils";

export function StatusBadge({
  status,
  className,
  dot = true,
}: {
  status: OrderStatus;
  className?: string;
  dot?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset",
        meta.className,
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} />}
      {meta.short}
    </span>
  );
}
