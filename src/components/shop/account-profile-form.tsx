"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { updateProfileAction } from "@/app/actions/customer-auth";
import type { Customer } from "@/lib/types";
import { cn, isValidPhone } from "@/lib/utils";

export function AccountProfileForm({ customer }: { customer: Customer }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: customer.name, phone: customer.phone });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(
    null,
  );

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (feedback) setFeedback(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (form.name.trim().length < 2) {
      setFeedback({ kind: "error", text: "Nama minimal 2 karakter." });
      return;
    }
    if (!isValidPhone(form.phone)) {
      setFeedback({ kind: "error", text: "Nomor WhatsApp tidak valid." });
      return;
    }
    setSaving(true);
    setFeedback(null);
    const result = await updateProfileAction({ name: form.name, phone: form.phone });
    setSaving(false);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.message });
      return;
    }
    setFeedback({ kind: "success", text: result.message ?? "Profil diperbarui." });
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="admin-card">
      <h2 className="font-display text-2xl text-cocoa-900">Data Akun</h2>
      <p className="mt-1 text-[11px] text-cocoa-400">
        Informasi ini otomatis dipakai saat checkout.
      </p>
      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="profile-name" className="label">Nama Lengkap</label>
          <input
            id="profile-name"
            className="field"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            maxLength={80}
            required
          />
        </div>
        <div>
          <label htmlFor="profile-email" className="label">Email</label>
          <input id="profile-email" className="field bg-cream-100" value={customer.email} disabled />
        </div>
        <div>
          <label htmlFor="profile-phone" className="label">Nomor WhatsApp</label>
          <input
            id="profile-phone"
            className="field"
            value={form.phone}
            onChange={(event) => update("phone", event.target.value)}
            inputMode="tel"
            required
          />
        </div>
      </div>
      {feedback && (
        <div
          role="status"
          className={cn(
            "mt-4 flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[11px]",
            feedback.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700",
          )}
        >
          {feedback.kind === "success" && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
          {feedback.text}
        </div>
      )}
      <button type="submit" disabled={saving} className="btn-primary btn-sm mt-5 w-full">
        {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
        {saving ? "Menyimpan..." : "Simpan Perubahan"}
      </button>
    </form>
  );
}
