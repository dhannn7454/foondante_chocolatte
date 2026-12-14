"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CheckCircle2,
  Cloud,
  Database,
  Loader2,
  LogOut,
  Save,
  ShieldCheck,
  Store,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { saveSettingsAction } from "@/app/actions/settings";
import type { AdminProfile, StoreSettings } from "@/lib/types";
import { cn, isValidPhone, normalizePhone } from "@/lib/utils";
import { PageHeader } from "./page-header";

export function SettingsForm({
  settings,
  admin,
  demo,
}: {
  settings: StoreSettings;
  admin: AdminProfile;
  demo: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    store_name: settings.store_name,
    whatsapp: settings.whatsapp,
    address: settings.address,
    opening_hours: settings.opening_hours,
    low_stock_threshold: String(settings.low_stock_threshold),
    delivery_fee: String(settings.delivery_fee),
    free_delivery_min: String(settings.free_delivery_min),
    bank_name: settings.bank_name,
    bank_account_number: settings.bank_account_number,
    bank_account_name: settings.bank_account_name,
    qris_note: settings.qris_note,
  });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (feedback) setFeedback(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (form.store_name.trim().length < 3) {
      setFeedback({ kind: "error", text: "Nama toko minimal 3 karakter." });
      return;
    }
    if (!isValidPhone(form.whatsapp)) {
      setFeedback({ kind: "error", text: "Nomor WhatsApp tidak valid." });
      return;
    }
    setSaving(true);
    setFeedback(null);
    const data = new FormData();
    data.set("store_name", form.store_name);
    data.set("whatsapp", form.whatsapp);
    data.set("address", form.address);
    data.set("opening_hours", form.opening_hours);
    data.set("low_stock_threshold", form.low_stock_threshold);
    data.set("delivery_fee", form.delivery_fee);
    data.set("free_delivery_min", form.free_delivery_min);
    data.set("bank_name", form.bank_name);
    data.set("bank_account_number", form.bank_account_number);
    data.set("bank_account_name", form.bank_account_name);
    data.set("qris_note", form.qris_note);

    const result = await saveSettingsAction(data);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.message });
    } else {
      setFeedback({ kind: "success", text: result.message ?? "Pengaturan disimpan." });
      router.refresh();
    }
    setSaving(false);
  }

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Pengaturan"
        description="Informasi toko yang tampil di website customer, batas peringatan stok, dan detail akun admin."
      />

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.8fr] xl:items-start">
        <form onSubmit={handleSubmit} className="admin-card">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-100 text-cocoa-700">
              <Store className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-2xl text-cocoa-900">Informasi Toko</h2>
              <p className="text-[10px] text-cocoa-400">
                Digunakan di header, footer, halaman kontak, dan pesan pesanan.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="store-name" className="label">Nama Toko <span className="text-red-500">*</span></label>
              <input
                id="store-name"
                className="field"
                value={form.store_name}
                onChange={(event) => update("store_name", event.target.value)}
                maxLength={80}
                required
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="store-whatsapp" className="label">Nomor WhatsApp Toko <span className="text-red-500">*</span></label>
                <input
                  id="store-whatsapp"
                  className="field"
                  value={form.whatsapp}
                  onChange={(event) => update("whatsapp", event.target.value)}
                  inputMode="tel"
                  placeholder="0812 3456 7890"
                  required
                />
                <p className="mt-1 text-[10px] text-cocoa-400">
                  Tersimpan sebagai {normalizePhone(form.whatsapp) || "-"}
                </p>
              </div>
              <div>
                <label htmlFor="store-threshold" className="label">Batas Minimum Stok Global</label>
                <input
                  id="store-threshold"
                  type="number"
                  min={0}
                  step={1}
                  className="field"
                  value={form.low_stock_threshold}
                  onChange={(event) => update("low_stock_threshold", event.target.value)}
                  required
                />
                <p className="mt-1 text-[10px] text-cocoa-400">
                  Dipakai jika bahan belum punya batas khusus.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="store-address" className="label">Alamat / Lokasi Pengambilan</label>
              <textarea
                id="store-address"
                className="field min-h-[80px] resize-y"
                value={form.address}
                onChange={(event) => update("address", event.target.value)}
                maxLength={200}
              />
            </div>

            <div>
              <label htmlFor="store-hours" className="label">Jam Operasional</label>
              <input
                id="store-hours"
                className="field"
                value={form.opening_hours}
                onChange={(event) => update("opening_hours", event.target.value)}
                maxLength={120}
                placeholder="Senin – Sabtu, 08.00 – 20.00 WIB"
              />
            </div>

            <div className="rounded-2xl border border-cocoa-100 bg-cream-50/60 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-500">
                Pengantaran
              </p>
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="store-delivery-fee" className="label">Biaya Pengantaran (Rp)</label>
                  <input
                    id="store-delivery-fee"
                    className="field"
                    value={form.delivery_fee}
                    onChange={(event) => update("delivery_fee", event.target.value.replace(/[^\d]/g, ""))}
                    inputMode="numeric"
                    placeholder="10000"
                  />
                </div>
                <div>
                  <label htmlFor="store-free-delivery" className="label">Min. Gratis Ongkir (Rp)</label>
                  <input
                    id="store-free-delivery"
                    className="field"
                    value={form.free_delivery_min}
                    onChange={(event) => update("free_delivery_min", event.target.value.replace(/[^\d]/g, ""))}
                    inputMode="numeric"
                    placeholder="250000"
                  />
                  <p className="mt-1 text-[10px] text-cocoa-400">Isi 0 untuk menonaktifkan.</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-cocoa-100 bg-cream-50/60 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa-500">
                Pembayaran Manual
              </p>
              <div className="mt-3 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="store-bank-name" className="label">Nama Bank</label>
                    <input
                      id="store-bank-name"
                      className="field"
                      value={form.bank_name}
                      onChange={(event) => update("bank_name", event.target.value)}
                      maxLength={60}
                      placeholder="BCA"
                    />
                  </div>
                  <div>
                    <label htmlFor="store-bank-number" className="label">Nomor Rekening</label>
                    <input
                      id="store-bank-number"
                      className="field"
                      value={form.bank_account_number}
                      onChange={(event) => update("bank_account_number", event.target.value)}
                      maxLength={40}
                      placeholder="1234567890"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="store-bank-owner" className="label">Nama Pemilik Rekening</label>
                  <input
                    id="store-bank-owner"
                    className="field"
                    value={form.bank_account_name}
                    onChange={(event) => update("bank_account_name", event.target.value)}
                    maxLength={80}
                    placeholder="Fondante Chocolate by Gungraka"
                  />
                </div>
                <div>
                  <label htmlFor="store-qris-note" className="label">Catatan QRIS</label>
                  <textarea
                    id="store-qris-note"
                    className="field min-h-[60px] resize-y"
                    value={form.qris_note}
                    onChange={(event) => update("qris_note", event.target.value)}
                    maxLength={200}
                    placeholder="Scan QRIS pada halaman pembayaran atau hubungi admin."
                  />
                </div>
              </div>
            </div>

            {feedback && (
              <div
                role="status"
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px]",
                  feedback.kind === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700",
                )}
              >
                {feedback.kind === "success" && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                {feedback.text}
              </div>
            )}

            <div className="flex justify-end border-t border-cocoa-100 pt-5">
              <button type="submit" disabled={saving} className="btn-primary btn-sm">
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                {saving ? "Menyimpan..." : "Simpan Pengaturan"}
              </button>
            </div>
          </div>
        </form>

        <div className="space-y-6">
          <section className="admin-card">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-400">
              Akun Admin
            </h2>
            <div className="mt-4 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cocoa-800 text-sm font-bold text-cream-50">
                {admin.full_name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-cocoa-900">{admin.full_name}</p>
                <p className="truncate text-[10px] text-cocoa-400">{admin.email}</p>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream-50 p-3 text-[10px] leading-relaxed text-cocoa-500">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-600" />
              Akses admin dikelola melalui {demo ? "sesi lokal mode demo" : "Supabase Authentication"}.
              Perubahan kredensial dilakukan di luar dashboard.
            </div>
            <form action={logoutAction} className="mt-4">
              <button type="submit" className="btn-secondary btn-sm w-full">
                <LogOut className="h-3.5 w-3.5" /> Keluar dari akun
              </button>
            </form>
          </section>

          <section className="admin-card">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-400">
              Penyimpanan Data
            </h2>
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className={cn("flex h-9 w-9 items-center justify-center rounded-full", demo ? "bg-caramel-400/15 text-caramel-600" : "bg-emerald-50 text-emerald-700")}>
                  {demo ? <Database className="h-4 w-4" /> : <Cloud className="h-4 w-4" />}
                </span>
                <div>
                  <p className="text-xs font-semibold text-cocoa-900">
                    {demo ? "Mode Demo (lokal)" : "Supabase (produksi)"}
                  </p>
                  <p className="text-[10px] text-cocoa-400">
                    {demo ? "Data tersimpan di server lokal" : "Database & autentikasi terhubung"}
                  </p>
                </div>
              </div>
              <span className={cn("h-2 w-2 rounded-full", demo ? "bg-amber-500" : "bg-emerald-500")} />
            </div>
            <p className="mt-4 text-[10px] leading-relaxed text-cocoa-400">
              {demo
                ? "Untuk produksi, isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY pada file .env, lalu jalankan skema di supabase/schema.sql. Aplikasi akan otomatis beralih ke Supabase."
                : "Service Role Key tidak pernah dikirim ke browser. Operasi customer menggunakan RPC dengan verifikasi nomor pesanan + WhatsApp, dan seluruh tabel dilindungi RLS."}
            </p>
          </section>

          <section className="rounded-3xl border border-cocoa-100 bg-white p-5 shadow-card">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cocoa-400">
              Catatan Operasional
            </h2>
            <p className="mt-3 text-[10px] leading-relaxed text-cocoa-500">
              Status pesanan yang diubah admin langsung terlihat oleh pelanggan beserta
              notifikasinya. Stok produk berkurang otomatis setelah pembayaran diverifikasi,
              sedangkan persediaan bahan baku dikelola manual.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
