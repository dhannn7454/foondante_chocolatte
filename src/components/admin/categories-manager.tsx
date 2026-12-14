"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Loader2, Pencil, Plus, Tags, Trash2, X } from "lucide-react";
import { deleteCategoryAction, saveCategoryAction } from "@/app/actions/categories";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";
import { PageHeader } from "./page-header";
import { ConfirmDialog } from "./confirm-dialog";

export function CategoriesManager({
  categories,
  counts,
}: {
  categories: Category[];
  counts: Record<string, number>;
}) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const uncategorized = counts.__none__ ?? 0;

  async function remove() {
    if (!deleteTarget) return;
    const result = await deleteCategoryAction(deleteTarget.id);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.message });
      return;
    }
    setFeedback({ kind: "success", text: `Kategori ${deleteTarget.name} dihapus.` });
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <>
      <PageHeader
        eyebrow="Master Category"
        title="Kategori Produk"
        description="Tambah, edit, dan hapus kategori. Setiap produk dapat dihubungkan ke kategori, dan kategori aktif otomatis muncul sebagai filter di halaman menu customer."
        action={
          <div className="flex items-center gap-2">
            <Link href="/admin/products" className="btn-secondary btn-sm">
              <ArrowLeft className="h-3.5 w-3.5" /> Produk
            </Link>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="btn-primary btn-sm"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Kategori
            </button>
          </div>
        }
      />

      {feedback && (
        <div
          role="status"
          className={cn(
            "mb-5 flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-xs",
            feedback.kind === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700",
          )}
        >
          <span>{feedback.text}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Tutup">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="mb-6 grid grid-cols-3 gap-3">
        {[
          { label: "Total kategori", value: categories.length, tone: "text-cocoa-950" },
          { label: "Aktif", value: categories.filter((item) => item.is_active).length, tone: "text-emerald-700" },
          { label: "Tanpa kategori", value: uncategorized, tone: "text-amber-700" },
        ].map((item) => (
          <div key={item.label} className="admin-card !p-4 sm:!p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-cocoa-400 sm:text-[10px]">
              {item.label}
            </p>
            <p className={cn("mt-1.5 font-display text-3xl", item.tone)}>{item.value}</p>
          </div>
        ))}
      </div>

      {categories.length === 0 ? (
        <div className="card px-6 py-16 text-center">
          <Tags className="mx-auto h-9 w-9 text-cocoa-300" />
          <h2 className="mt-4 font-display text-3xl text-cocoa-900">Belum ada kategori</h2>
          <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-cocoa-500">
            Tambahkan kategori pertama agar produk dapat dikelompokkan di halaman customer.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-primary mt-6"
          >
            <Plus className="h-4 w-4" /> Tambah Kategori
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <article key={category.id} className="admin-card flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-100 text-cocoa-700">
                    <Tags className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-2xl leading-tight text-cocoa-900">{category.name}</h2>
                    <p className="mt-0.5 font-mono text-[9px] text-cocoa-300">/{category.slug}</p>
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.08em] ring-1 ring-inset",
                    category.is_active
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : "bg-stone-100 text-stone-600 ring-stone-200",
                  )}
                >
                  {category.is_active ? "Aktif" : "Nonaktif"}
                </span>
              </div>
              <p className="mt-3 min-h-[2.5rem] text-[11px] leading-relaxed text-cocoa-500">
                {category.description || "Belum ada deskripsi."}
              </p>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-cream-50 px-3 py-2 text-[10px]">
                <span className="text-cocoa-400">Produk terhubung</span>
                <span className="font-bold text-cocoa-800">{counts[category.id] ?? 0}</span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(category);
                    setFormOpen(true);
                  }}
                  className="btn-secondary btn-sm flex-1 !px-3 !py-2"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(category)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-cocoa-200 text-cocoa-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                  aria-label={`Hapus ${category.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-4 text-[10px] leading-relaxed text-cocoa-400">
        Kategori yang dinonaktifkan tidak muncul sebagai filter di halaman customer, tetapi produk
        yang terhubung tetap tampil di daftar menu.
      </p>

      {formOpen && (
        <CategoryFormModal
          category={editing}
          onClose={() => setFormOpen(false)}
          onSaved={(message) => {
            setFormOpen(false);
            setFeedback({ kind: "success", text: message });
            router.refresh();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus kategori?"
        description={
          deleteTarget
            ? `${deleteTarget.name} akan dihapus. Produk yang memakai kategori ini tetap ada, namun menjadi tanpa kategori sampai dihubungkan ulang.`
            : ""
        }
        confirmLabel="Hapus Kategori"
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </>
  );
}

function CategoryFormModal({
  category,
  onClose,
  onSaved,
}: {
  category: Category | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState({
    name: category?.name ?? "",
    description: category?.description ?? "",
    sortOrder: category ? String(category.sort_order) : "0",
    active: category?.is_active ?? true,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(field: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [field]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (form.name.trim().length < 2) {
      setError("Nama kategori minimal 2 karakter.");
      return;
    }
    setSaving(true);
    setError("");
    const data = new FormData();
    data.set("id", category?.id ?? "");
    data.set("name", form.name.trim());
    data.set("description", form.description.trim());
    data.set("sort_order", form.sortOrder);
    data.set("is_active", String(form.active));
    const result = await saveCategoryAction(data);
    if (!result.ok) {
      setError(result.message);
      setSaving(false);
      return;
    }
    onSaved(result.message ?? "Kategori disimpan.");
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4">
      <div className="fixed inset-0 bg-cocoa-950/45 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-cocoa-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-cocoa-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-caramel-600">
              {category ? "Edit Kategori" : "Kategori Baru"}
            </p>
            <h2 id="category-modal-title" className="mt-0.5 font-display text-2xl text-cocoa-950">
              {category ? category.name : "Tambah Kategori"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-cocoa-400 transition hover:bg-cream-100"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-5 py-5 sm:px-6">
            <div>
              <label htmlFor="category-name" className="label">Nama Kategori <span className="text-red-500">*</span></label>
              <input
                id="category-name"
                className="field"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Contoh: Brownies"
                maxLength={40}
                required
              />
            </div>
            <div>
              <label htmlFor="category-description" className="label">Deskripsi</label>
              <textarea
                id="category-description"
                className="field min-h-[80px] resize-y"
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
                placeholder="Deskripsi singkat kategori."
                maxLength={200}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="category-order" className="label">Urutan Tampil</label>
                <input
                  id="category-order"
                  type="number"
                  min={0}
                  max={999}
                  className="field"
                  value={form.sortOrder}
                  onChange={(event) => update("sortOrder", event.target.value)}
                />
              </div>
              <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-cocoa-100 bg-cream-50 px-4 py-3.5">
                <div>
                  <p className="text-xs font-semibold text-cocoa-800">Aktif</p>
                  <p className="mt-0.5 text-[10px] text-cocoa-400">Tampil sebagai filter menu.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={form.active}
                  aria-label="Status kategori aktif"
                  onClick={() => update("active", !form.active)}
                  className={cn(
                    "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition",
                    form.active ? "bg-emerald-500" : "bg-cocoa-200",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow transition-all",
                      form.active ? "left-[22px]" : "left-0.5",
                    )}
                  >
                    {form.active && <Check className="h-3 w-3 text-cocoa-700" />}
                  </span>
                </button>
              </label>
            </div>
            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] text-red-700">
                {error}
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-cocoa-100 bg-cream-50 px-5 py-4 sm:px-6">
            <button type="button" onClick={onClose} className="btn-secondary btn-sm" disabled={saving}>
              Batal
            </button>
            <button type="submit" className="btn-primary btn-sm" disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {saving ? "Menyimpan..." : category ? "Simpan Perubahan" : "Tambah Kategori"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
