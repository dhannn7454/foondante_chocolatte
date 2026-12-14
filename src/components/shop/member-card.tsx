import { Crown, Sparkles } from "lucide-react";
import type { Customer } from "@/lib/types";
import { cn, formatDate, formatIDR, memberTier } from "@/lib/utils";

const TIERS = [
  { name: "Bronze", minSpent: 0 },
  { name: "Silver", minSpent: 500_000 },
  { name: "Gold", minSpent: 2_000_000 },
];

export function MemberCard({ customer }: { customer: Customer }) {
  const tier = memberTier(customer.total_spent);
  const nextTier = TIERS.find((item) => item.minSpent > customer.total_spent);
  const progress = nextTier
    ? Math.min(
        100,
        Math.round(
          ((customer.total_spent - tier.minSpent) / (nextTier.minSpent - tier.minSpent)) * 100,
        ),
      )
    : 100;

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br p-6 text-cocoa-900 shadow-lift",
        tier.className,
      )}
    >
      <div className="grain absolute inset-0 opacity-40" aria-hidden />
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-cocoa-800/60">
              Fondanté Member Card
            </p>
            <p className="mt-1 font-display text-2xl italic leading-none">Fondanté<span className="not-italic">.</span></p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] backdrop-blur">
            <Crown className="h-3 w-3" /> {tier.name}
          </span>
        </div>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-[9px] uppercase tracking-[0.18em] text-cocoa-800/50">Nama Member</p>
            <p className="mt-0.5 text-lg font-semibold leading-tight">{customer.name}</p>
            <p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-cocoa-800/50">
              Nomor Member
            </p>
            <p className="font-mono text-sm font-semibold tracking-[0.12em]">{customer.member_code}</p>
          </div>
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-[0.18em] text-cocoa-800/50">Poin</p>
            <p className="font-display text-4xl leading-none">{customer.points}</p>
            <p className="mt-1 text-[9px] text-cocoa-800/60">≈ {formatIDR(customer.points * 100)}</p>
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-[9px] font-medium text-cocoa-800/70">
            <span>Bergabung {formatDate(customer.created_at)}</span>
            <span>
              {nextTier
                ? `Menuju ${nextTier.name}`
                : "Tier tertinggi"}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/50">
            <div
              className="h-full rounded-full bg-cocoa-900/80"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1.5 text-[9px] text-cocoa-800/60">
            {nextTier
              ? `Belanja ${formatIDR(nextTier.minSpent - customer.total_spent)} lagi untuk naik tier.`
              : "Terima kasih sudah menjadi member setia kami."}
          </p>
        </div>
      </div>
      <Sparkles className="absolute -right-5 -top-5 h-24 w-24 text-white/30" aria-hidden />
    </article>
  );
}
