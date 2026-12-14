import Link from "next/link";
import { Clock, MapPin, MessageCircle } from "lucide-react";
import { getRepository } from "@/lib/data";
import { formatPhoneDisplay, whatsappLink } from "@/lib/utils";
import { Logo } from "./logo";

const FALLBACK = {
  store_name: "FONDANTÉ CHOCOLATE",
  whatsapp: "6281234567890",
  address: "Jl. Kaliurang KM 5, Sleman, Yogyakarta",
  opening_hours: "Senin – Sabtu, 08.00 – 20.00 WIB",
};

export async function SiteFooter() {
  let settings = FALLBACK;
  try {
    const repo = await getRepository();
    const store = await repo.getSettings();
    settings = {
      store_name: store.store_name,
      whatsapp: store.whatsapp,
      address: store.address,
      opening_hours: store.opening_hours,
    };
  } catch {
    settings = FALLBACK;
  }

  return (
    <footer className="mt-24 bg-cocoa-900 text-cream-200">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr]">
        <div className="max-w-sm">
          <Logo dark />
          <p className="mt-6 text-sm leading-relaxed text-cream-300/80">
            Dessert cokelat premium dengan tekstur lembut dan rasa yang dalam, dibuat fresh dalam
            batch kecil. Dibuat dengan tangan, untuk momen yang layak dikenang.
          </p>
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-caramel-400">
            Handcrafted in Yogyakarta
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100">
            Jelajahi
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-cream-300/80">
            <li><Link className="transition hover:text-cream-50" href="/">Home</Link></li>
            <li><Link className="transition hover:text-cream-50" href="/menu">Our Menu</Link></li>
            <li><Link className="transition hover:text-cream-50" href="/about">About Us</Link></li>
            <li><Link className="transition hover:text-cream-50" href="/menu">Order Now</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100">
            Pesanan
          </h3>
          <ul className="mt-5 space-y-3 text-sm text-cream-300/80">
            <li><Link className="transition hover:text-cream-50" href="/track">My Orders</Link></li>
            <li><Link className="transition hover:text-cream-50" href="/cart">Cart</Link></li>
            <li><Link className="transition hover:text-cream-50" href="/checkout">Checkout</Link></li>
            <li>
              <Link className="transition hover:text-cream-50" href="/admin/login">
                Admin Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100">
            Hubungi Kami
          </h3>
          <ul className="mt-5 space-y-4 text-sm text-cream-300/80">
            <li className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-caramel-400" />
              <a
                href={whatsappLink(settings.whatsapp)}
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-cream-50"
              >
                {formatPhoneDisplay(settings.whatsapp)}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-caramel-400" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-caramel-400" />
              <span>{settings.opening_hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-6 text-[11px] text-cream-300/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {settings.store_name}. Seluruh hak cipta dilindungi.</p>
          <p>Dibuat dengan cokelat, butter, dan kesabaran.</p>
        </div>
      </div>
    </footer>
  );
}
