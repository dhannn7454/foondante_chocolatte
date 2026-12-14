import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FONDANTÉ CHOCOLATE — Dessert & Chocolate Premium",
    template: "%s · FONDANTÉ CHOCOLATE",
  },
  description:
    "Foncup, Signature dengan free topping, dan Minibite best seller. Dessert cokelat premium, dibuat fresh dalam batch kecil di Yogyakarta.",
  keywords: [
    "dessert cokelat",
    "Fondanté Chocolate",
    "Foncup",
    "Signature",
    "Minibite",
    "dessert Yogyakarta",
    "pesan dessert online",
  ],
  openGraph: {
    title: "FONDANTÉ CHOCOLATE",
    description:
      "Foncup, Signature, dan Minibite. Dessert cokelat premium yang dibuat fresh dalam batch kecil.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
