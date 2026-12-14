import type { Metadata } from "next";
import { MessageCircle, ReceiptText, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { getRepository } from "@/lib/data";
import { OrderLookup } from "@/components/shop/order-lookup";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Orders",
  description:
    "Lacak pesanan dessert Fondanté menggunakan nomor pesanan dan nomor WhatsApp, atau masuk ke akun member.",
};

export default async function TrackPage() {
  const repo = await getRepository();
  const settings = await repo.getSettings();

  return (
    <section className="hero-glow border-b border-cocoa-100/60">
      <div className="container-page py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="eyebrow justify-center">My Orders</p>
            <h1 className="mt-4 font-display text-5xl leading-tight tracking-tight text-cocoa-950 sm:text-6xl">
              Pesananmu, <span className="italic text-caramel-600">di mana pun.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cocoa-500">
              Masukkan nomor pesanan dan nomor WhatsApp yang kamu gunakan saat checkout untuk
              melihat detail dan status pesanan lewat nomor pesanan dan WhatsApp.
            </p>
          </div>

          <div className="mt-10">
            <OrderLookup whatsapp={settings.whatsapp} />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: ReceiptText,
                title: "Nomor pesanan",
                text: "Ditampilkan setelah checkout dan berformat FND-XXXXXX-XXXX.",
              },
              {
                icon: ShieldCheck,
                title: "Verifikasi aman",
                text: "Hanya nomor pesanan + WhatsApp yang cocok dapat melihat detail.",
              },
              {
                icon: MessageCircle,
                title: "Butuh bantuan?",
                text: "Hubungi tim Fondante melalui WhatsApp jika pesananmu butuh penyesuaian.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/70 bg-white/60 p-4 backdrop-blur">
                <item.icon className="h-4 w-4 text-caramel-600" />
                <p className="mt-2 text-xs font-semibold text-cocoa-900">{item.title}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-cocoa-500">{item.text}</p>
              </div>
            ))}
          </div>

          <p className="mt-7 text-center text-xs text-cocoa-400">
            Belum punya pesanan?{" "}
            <Link href="/menu" className="font-semibold text-cocoa-700 underline underline-offset-4">
              Mulai pilih dessert
            </Link>{" "}
            atau{" "}
            <a
              href={whatsappLink(settings.whatsapp, "Halo Fondante, saya butuh bantuan terkait pesanan.")}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-cocoa-700 underline underline-offset-4"
            >
              hubungi kami
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
