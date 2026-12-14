import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChefHat, Heart, Leaf, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Cerita Fondante.Chocolate by Gungraka: brownies artisan yang dibuat tangan dalam batch kecil dengan bahan jujur dan cokelat couverture premium.",
};

const PROCESS = [
  {
    number: "01",
    title: "Pilih bahan",
    text: "Cokelat couverture, butter, telur, dan gula dipilih dengan standar yang sama setiap hari.",
  },
  {
    number: "02",
    title: "Aduk perlahan",
    text: "Adonan diaduk dengan teknik yang menjaga udara tetap ringan tanpa mengorbankan tekstur fudgy.",
  },
  {
    number: "03",
    title: "Panggang presisi",
    text: "Suhu dan waktu dijaga agar bagian tengah tetap moist dan permukaannya crackly.",
  },
  {
    number: "04",
    title: "Istirahatkan",
    text: "Brownies didiamkan sebelum dipotong agar rasa menyatu dan setiap potongan tetap rapi.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="hero-glow border-b border-cocoa-100/70">
        <div className="container-page grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
          <div>
            <p className="eyebrow">About Us</p>
            <h1 className="mt-5 max-w-2xl font-display text-5xl leading-[0.98] tracking-tight text-cocoa-950 sm:text-6xl">
              Dari dapur kecil, dengan <span className="italic text-caramel-600">standar yang tidak kecil.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-cocoa-500">
              Fondante.Chocolate by Gungraka adalah rumah bagi brownies yang dibuat satu loyang
              demi satu loyang. Kami percaya bahwa rasa yang baik lahir dari bahan yang jujur,
              waktu yang cukup, dan tangan yang peduli.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/menu" className="btn-primary px-7 py-4">
                Coba Brownies Kami <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/track" className="btn-secondary px-7 py-4">
                Lacak Pesanan
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-t-[8rem] rounded-b-[2rem] bg-cream-200 shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/about.jpg"
                alt="Brownies Fondante di atas meja kayu"
                className="h-[400px] w-full object-cover sm:h-[500px]"
              />
            </div>
            <div className="absolute -bottom-5 left-4 rounded-2xl border border-white/60 bg-cream-50/95 px-5 py-4 shadow-lift backdrop-blur sm:left-8">
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-caramel-600">
                Since the first batch
              </p>
              <p className="mt-1 font-display text-xl text-cocoa-900">Handmade in Yogyakarta</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow">Cerita Kami</p>
            <h2 className="section-title mt-4">
              Brownies yang <span className="italic text-caramel-600">tidak terburu-buru.</span>
            </h2>
          </div>
          <div className="space-y-5 text-sm leading-[1.9] text-cocoa-500">
            <p>
              Semuanya dimulai dari kecintaan pada brownies yang benar-benar brownies: padat,
              fudgy, dengan lapisan cokelat yang meleleh di bagian tengah. Bukan kue cokelat yang
              kebetulan dipotong kotak.
            </p>
            <p>
              Di dapur Fondante, kami memilih untuk tidak mempercepat proses. Adonan diaduk dengan
              tangan, dipanggang dalam batch kecil, dan didiamkan sebelum dipotong. Cara ini memang
              memakan waktu — tetapi itulah yang membuat teksturnya berbeda.
            </p>
            <p>
              Nama Gungraka adalah nama keluarga kami, dan setiap loyang yang keluar dari dapur
              membawa nama itu. Artinya, ada standar yang harus dijaga: bahan yang bisa kami
              pertanggungjawabkan, rasa yang konsisten, dan pelayanan yang hangat.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              {["Bahan jujur", "Batch kecil", "Dibuat tangan", "Tanpa pengawet"].map((tag) => (
                <span key={tag} className="rounded-full border border-cocoa-200 bg-white px-4 py-1.5 text-[11px] font-medium text-cocoa-600">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cocoa-900 py-20 text-cream-100">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <div>
              <p className="eyebrow !text-caramel-400">Proses Kami</p>
              <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
                Empat langkah, <span className="italic text-caramel-300">tanpa jalan pintas.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-300/70">
                Setiap tahap punya alasan. Kami menjaga prosesnya agar kamu bisa menikmati hasil
                yang sama, kapan pun kamu memesan.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {PROCESS.map((step) => (
                <div key={step.number} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                  <span className="font-display text-3xl italic text-caramel-400">{step.number}</span>
                  <h3 className="mt-4 text-sm font-semibold text-cream-50">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-cream-300/65">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Heart,
              title: "Dibuat dengan peduli",
              text: "Kami mengenal setiap produk yang keluar dari dapur. Tidak ada produksi yang lepas dari kontrol kualitas.",
            },
            {
              icon: Leaf,
              title: "Bahan yang bisa dijelaskan",
              text: "Jika kamu bertanya apa isinya, kami bisa menjawab dengan jelas. Tanpa bahan yang tidak perlu.",
            },
            {
              icon: ChefHat,
              title: "Konsisten, bukan seragam",
              text: "Setiap batch dibuat tangan, jadi ada karakter di dalamnya. Standarnya tetap sama.",
            },
          ].map((item) => (
            <div key={item.title} className="card p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-100 text-cocoa-700">
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-2xl text-cocoa-900">{item.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-cocoa-500">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-cream-100 px-6 py-14 text-center sm:px-12">
          <div className="grain absolute inset-0 opacity-60" aria-hidden />
          <div className="relative mx-auto max-w-xl">
            <Sparkles className="mx-auto h-7 w-7 text-caramel-600" />
            <h2 className="mt-5 font-display text-4xl leading-tight text-cocoa-950 sm:text-5xl">
              Coba sendiri, rasakan bedanya.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cocoa-500">
              Tiga varian signature, satu pengalaman yang sama: brownies yang dibuat dengan niat.
            </p>
            <Link href="/menu" className="btn-primary mt-7 px-7 py-4">
              Lihat Menu <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
