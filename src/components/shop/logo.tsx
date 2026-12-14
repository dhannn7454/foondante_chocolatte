import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  return (
    <Link href="/" className="group inline-flex flex-col leading-none">
      <span
        className={cn(
          "font-display tracking-tight transition-colors",
          compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl",
          dark ? "text-cream-50" : "text-cocoa-900",
        )}
      >
        <span className="italic">Fondanté</span>
        <span className="not-italic text-caramel-500">.</span>
        <span className={cn("not-italic", compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl")}>
          Chocolate
        </span>
      </span>
      <span
        className={cn(
          "mt-1 pl-0.5 text-[9px] font-semibold uppercase tracking-[0.32em]",
          dark ? "text-cream-300" : "text-cocoa-500",
        )}
      >
        by Gungraka
      </span>
    </Link>
  );
}
