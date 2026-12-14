import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-5">
      <div className="max-w-md text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-caramel-600">
          404 · Halaman tidak ditemukan
        </p>
        <h1 className="mt-4 font-display text-5xl leading-tight text-cocoa-950">
          Sepertinya halaman ini <span className="italic text-caramel-600">sudah habis.</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-cocoa-500">
          Seperti brownies di meja, kadang yang dicari sudah tidak ada. Kembali ke halaman utama
          atau lihat menu kami yang tersedia.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Kembali ke Home
          </Link>
          <Link href="/menu" className="btn-secondary">
            <Search className="h-4 w-4" /> Lihat Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
