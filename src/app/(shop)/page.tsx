import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock3,
  HeartHandshake,
  Leaf,
  PackageCheck,
  Sparkles,
  Wheat,
} from "lucide-react";
import { getRepository } from "@/lib/data";
import { ProductCard } from "@/components/shop/product-card";
import { formatIDR } from "@/lib/utils";

export const metadata = {
  title: "Dessert & Chocolate Premium",
  description:
    "Fondanté Chocolate — Foncup, Signature dengan free topping, dan Minibite best seller. Dessert cokelat premium, dibuat fresh dalam batch kecil di Yogyakarta.",
};

const VALUES = [
  {
    icon: Wheat,
    title: "Cokelat couverture premium",
    text: "Bukan cokelat compound. Kami memakai couverture dengan kandungan cocoa tinggi untuk rasa yang dalam dan bersih.",
  },
  {
    icon: HeartHandshake,
    title: "Dibuat tangan, batch kecil",
    text: "Setiap loyang diaduk dan dipanggang dengan tangan. Kualitasnya dijaga, bukan dipercepat.",
  },
  {
    icon: Leaf,
    title: "Tanpa pengawet",
    text: "Hanya bahan yang kami kenal: butter, telur, gula, cokelat, dan kesabaran. Tanpa bahan pengawet.",
  },
  {
    icon: Clock3,
    title: "Fresh sesuai jadwalmu",
    text: "Dibuat berdasarkan pre-order agar dessert tiba dalam kondisi terbaiknya, bukan setelah berminggu-minggu di rak.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Pilih dessert favoritmu",
    text: "Foncup, Signature, atau Minibite. Tentukan jumlahnya sesuai kebutuhan.",
  },
  {
    number: "02",
    title: "Isi detail pesanan",
    text: "Masuk ke akun member, pilih pickup atau delivery, lalu selesaikan pembayaran.",
  },
  {
    number: "03",
    title: "Kami siapkan fresh",
    text: "Kamu akan menerima nomor pesanan unik untuk memantau status dari dapur hingga siap diambil.",
  },
];

export default async function HomePage() {
  const repo = await getRepository();
  const products = await repo.getProducts();
  const featured = products.slice(0, 3);
  const startingPrice = products.length
    ? Math.min(...products.map((product) => product.price))
    : 5000;

  return (
    <>
      <section className="hero-glow relative overflow-hidden">
        <div className="container-page grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24 lg:pt-20">
          <div className="animate-fade-up">
            <p className="eyebrow">
              <span className="h-px w-6 bg-caramel-500" />
              Fondante.Chocolate by Gungraka
            </p>
            <h1 className="mt-6 max-w-xl font-display text-5xl leading-[0.98] tracking-tight text-cocoa-950 sm:text-6xl xl:text-7xl">
              Dessert cokelat,
              <span className="mt-1 block italic text-caramel-600">dibuat untuk dikenang.</span>
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-cocoa-500 sm:text-base">
              Lembut, pekat, dan dibuat fresh dalam batch kecil dengan cokelat premium. Dari
              Foncup yang praktis hingga Signature dengan topping pilihan — untuk momen yang layak
              dirayakan.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/menu" className="btn-primary px-7 py-4">
                Order Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#cara-pesan" className="btn-secondary px-7 py-4">
                Cara Pesan
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-cocoa-500">
              {["Cokelat couverture", "100% butter", "Tanpa pengawet"].map((item) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-cocoa-800 text-cream-50">
                    <Check className="h-3 w-3" />
                  </span>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] animate-fade-in">
            <div className="absolute -inset-5 rounded-[3rem] border border-caramel-500/20" aria-hidden />
            <div className="relative overflow-hidden rounded-t-[12rem] rounded-b-[2.5rem] bg-cream-200 shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero.jpg"
                alt="Dessert cokelat Fondanté dengan lelehan cokelat"
                className="h-[420px] w-full object-cover sm:h-[540px] lg:h-[600px]"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-cocoa-950/45 to-transparent" />
            </div>

            <div className="absolute -left-3 bottom-8 rounded-2xl border border-white/60 bg-cream-50/95 p-4 shadow-lift backdrop-blur sm:-left-8 sm:p-5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-caramel-600">
                Signature Dessert
              </p>
              <p className="mt-1 font-display text-xl text-cocoa-900">Mulai dari {formatIDR(startingPrice)}</p>
              <p className="mt-0.5 text-[11px] text-cocoa-400">Foncup 500 ml · fresh batch</p>
            </div>

            <div className="absolute -right-2 top-8 rounded-full border border-white/60 bg-cream-50/95 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-cocoa-700 shadow-soft backdrop-blur sm:-right-5">
              <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-sage-500" />
              Freshly baked daily
            </div>
          </div>
        </div>

        <div className="border-y border-cocoa-100/80 bg-cream-100/40">
          <div className="container-page grid grid-cols-2 divide-x divide-cocoa-100/80 py-5 text-center sm:grid-cols-4">
            {[
              ["Small batch", "Setiap loyang dijaga"],
              ["Premium cocoa", "Couverture pilihan"],
              ["Pre-order H-2", "Selalu fresh"],
              ["Member & poin", "Kumpulkan reward"],
            ].map(([title, text]) => (
              <div key={title} className="px-3 py-2">
                <p className="font-display text-lg text-cocoa-800">{title}</p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-cocoa-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pt-20 sm:pt-24">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Our Menu</p>
            <h2 className="section-title mt-4 max-w-xl">
              Tiga kategori. <span className="italic text-caramel-600">Satu standar.</span>
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-cocoa-700 transition hover:text-caramel-600"
          >
            Lihat semua menu <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {featured.length === 0 && (
          <div className="surface mt-10 p-10 text-center text-sm text-cocoa-500">
            Menu sedang diperbarui. Silakan kembali sebentar lagi.
          </div>
        )}
      </section>

      <section className="container-page pt-24">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about.jpg"
                alt="Dessert cokelat Fondanté disajikan bersama teh"
                className="h-[380px] w-full object-cover sm:h-[480px]"
              />
            </div>
            <div className="absolute -bottom-6 right-4 max-w-[220px] rounded-2xl bg-cocoa-900 p-5 text-cream-100 shadow-lift sm:right-8">
              <Sparkles className="h-5 w-5 text-caramel-400" />
              <p className="mt-3 font-display text-xl leading-snug">
                &ldquo;Sederhana bahannya, serius rasanya.&rdquo;
              </p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-cream-300/70">
                Filosofi dapur Fondante
              </p>
            </div>
          </div>

          <div>
            <p className="eyebrow">Mengapa Fondante</p>
            <h2 className="section-title mt-4">
              Detail kecil yang membuat <span className="italic text-caramel-600">rasa berbeda.</span>
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-cocoa-500">
              Kami tidak mengejar jumlah. Kami mengejar loyang yang tepat: cokelat yang meleleh
              perlahan, bagian tengah yang tetap moist, dan permukaan tipis yang crackly.
            </p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {VALUES.map((value) => (
                <div key={value.title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-200 text-cocoa-700">
                    <value.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-cocoa-900">{value.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-cocoa-500">{value.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link
              href="/about"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-cocoa-800 transition hover:text-caramel-600"
            >
              Kenali cerita kami <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="cara-pesan" className="container-page scroll-mt-24 pt-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-cream-100 px-6 py-12 sm:px-10 lg:px-14">
          <div className="grain absolute inset-0 opacity-60" aria-hidden />
          <div className="relative grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div>
              <p className="eyebrow">Cara Pesan</p>
              <h2 className="section-title mt-4">
                Dari dapur kami <span className="italic text-caramel-600">ke meja kamu.</span>
              </h2>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-cocoa-500">
                Pemesanan langsung melalui website — tanpa chat panjang, dengan akun member. Simpan nomor
                pesananmu untuk melihat status kapan saja.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs text-cocoa-600">
                <Clock3 className="h-3.5 w-3.5 text-caramel-600" />
                Disarankan pre-order minimal H-2
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.number} className="rounded-3xl border border-white/80 bg-white/75 p-6 backdrop-blur">
                  <span className="font-display text-3xl italic text-caramel-500">{step.number}</span>
                  <h3 className="mt-4 text-sm font-semibold text-cocoa-900">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-cocoa-500">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pt-24">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-cocoa-900 px-6 py-14 text-center text-cream-100 sm:px-12 sm:py-16">
          <div className="grain absolute inset-0 opacity-30" aria-hidden />
          <div className="relative mx-auto max-w-2xl">
            <PackageCheck className="mx-auto h-8 w-8 text-caramel-400" />
            <h2 className="mt-5 font-display text-4xl leading-tight sm:text-5xl">
              Ada momen yang layak dirayakan?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-cream-300/80">
              Biarkan dessert cokelat kami menjadi bagiannya. Pesan sekarang dan pilih waktu yang
              paling pas untukmu.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/menu" className="btn bg-cream-50 px-7 py-4 text-cocoa-900 hover:bg-white">
                Order Now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/track"
                className="btn border border-white/20 px-7 py-4 text-cream-100 hover:bg-white/10"
              >
                Lacak Pesanan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
