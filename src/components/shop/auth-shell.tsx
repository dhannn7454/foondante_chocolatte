import Link from "next/link";
import { Sparkles } from "lucide-react";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
}: {
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <section className="hero-glow relative overflow-hidden">
      <div className="container-page grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16 lg:py-20">
        <div className="relative hidden overflow-hidden rounded-[2.5rem] bg-cocoa-900 shadow-lift lg:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero.jpg"
            alt="Dessert cokelat Fondanté"
            className="h-[560px] w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950 via-cocoa-950/50 to-cocoa-900/10" />
          <div className="absolute inset-0 flex flex-col justify-between p-9">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] font-medium text-cream-200/80 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-caramel-400" /> Fondante Member
            </span>
            <div>
              <h2 className="max-w-sm font-display text-4xl leading-[1.05] text-cream-50">
                Kumpulkan poin, raih <span className="italic text-caramel-300">reward manis.</span>
              </h2>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-300/70">
                Setiap transaksi menambah poin yang bisa ditukar menjadi diskon. Simpan member card
                kamu dan pantau setiap pesanan langsung dari website.
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight text-cocoa-950 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa-500">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-center text-xs text-cocoa-500">{footer}</div>
          <p className="mt-6 text-center text-[10px] leading-relaxed text-cocoa-400">
            Dengan melanjutkan, kamu menyetujui data akun digunakan untuk memproses pesanan dan
            program member Fondanté Chocolate.{" "}
            <Link href="/about" className="underline underline-offset-2">
              Pelajari kami
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
