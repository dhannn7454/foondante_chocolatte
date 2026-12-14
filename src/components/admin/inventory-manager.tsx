"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Boxes,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
import { deleteInventoryAction, saveInventoryAction } from "@/app/actions/inventory";
import type { InventoryItem } from "@/lib/types";
import { cn, formatDateTime, isLowStock } from "@/lib/utils";
import { PageHeader } from "./page-header";
import { ConfirmDialog } from "./confirm-dialog";

export function InventoryManager({
  inventory,
  defaultThreshold,
}: {
  inventory: InventoryItem[];
  defaultThreshold: number;
}) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const thresholdOf = (item: InventoryItem) =>
    item.low_stock_threshold || defaultThreshold;

  const stats = useMemo(() => {
    const low = inventory.filter((item) => isLowStock(item.quantity, thresholdOf(item))).length;
    const out = inventory.filter((item) => item.quantity <= 0).length;
    return { total: inventory.length, low, out };
  }, [inventory, defaultThreshold]);

  async function remove() {
    if (!deleteTarget) return;
    const result = await deleteInventoryAction(deleteTarget.id);
    if (!result.ok) {
      setFeedback({ kind: "error", text: result.message });
      return;
    }
    setFeedback({ kind: "success", text: `Bahan ${deleteTarget.name} dihapus.` });
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <>
      <PageHeader
        eyebrow="Inventory Management"
        title="Persediaan Bahan"
        description="Catat stok bahan baku secara manual dan pantau bahan yang mendekati batas minimum."
        action={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-primary btn-sm"
          >
            <Plus className="h-3.5 w-3.5" /> Tambah Bahan
          </button>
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

      <div className="mb-5 grid grid-cols-3 gap-3">
        {[
          { label: "Total bahan", value: stats.total, tone: "text-cocoa-950" },
          { label: "Stok menipis", value: stats.low, tone: "text-amber-700" },
          { label: "Stok habis", value: stats.out, tone: "text-red-600" },
        ].map((item) => (
          <div key={item.label} className="admin-card !p-4 sm:!p-5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-cocoa-400 sm:text-[10px]">
              {item.label}
            </p>
            <p className={cn("mt-1.5 font-display text-3xl", item.tone)}>{item.value}</p>
          </div>
        ))}
      </div>

      {stats.low > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="text-xs font-semibold text-amber-900">
              {stats.low} bahan baku berada di atau di bawah batas minimum
            </p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-amber-800/80">
              Segera perbarui stok agar produksi brownies berikutnya tetap lancar.
            </p>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <div className="flex items-center justify-between gap-3 border-b border-cocoa-100 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-cocoa-900">Daftar Bahan Baku</h2>
            <p className="mt-0.5 text-[10px] text-cocoa-400">
              Batas minimum global: {defaultThreshold}
            </p>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-cream-100 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-cocoa-500 sm:inline-flex">
            <Boxes className="h-3 w-3" /> Stok manual
          </span>
        </div>

        {inventory.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Boxes className="mx-auto h-8 w-8 text-cocoa-300" />
            <p className="mt-3 text-sm font-medium text-cocoa-700">Belum ada bahan baku</p>
            <p className="mt-1 text-xs text-cocoa-400">
              Tambahkan bahan baku untuk mulai memantau persediaan.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="btn-primary btn-sm mt-4"
            >
              <Plus className="h-3.5 w-3.5" /> Tambah Bahan
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Bahan Baku</th>
                  <th>Stok Tersedia</th>
                  <th className="hidden lg:table-cell">Batas Minimum</th>
                  <th>Status</th>
                  <th className="hidden xl:table-cell">Terakhir Diperbarui</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => {
                  const threshold = thresholdOf(item);
                  const low = isLowStock(item.quantity, threshold);
                  const out = item.quantity <= 0;
                  const percent = Math.max(0, Math.min(100, (item.quantity / Math.max(threshold * 2, 1)) * 100));
                  return (
                    <tr key={item.id}>
                      <td>
                        <p className="text-sm font-semibold text-cocoa-900">{item.name}</p>
                        <p className="mt-0.5 text-[10px] text-cocoa-400">Satuan: {item.unit}</p>
                      </td>
                      <td>
                        <p className={cn("text-sm font-bold", out ? "text-red-600" : low ? "text-amber-700" : "text-cocoa-900")}>
                          {item.quantity} <span className="text-[10px] font-medium text-cocoa-400">{item.unit}</span>
                        </p>
                        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-cream-200">
                          <div
                            className={cn(
                              "h-full rounded-full",
                              out ? "bg-red-500" : low ? "bg-amber-500" : "bg-emerald-500",
                            )}
                            style={{ width: `${Math.max(percent, item.quantity > 0 ? 5 : 0)}%` }}
                          />
                        </div>
                      </td>
                      <td className="hidden text-xs text-cocoa-600 lg:table-cell">
                        {threshold} <span className="text-[10px] text-cocoa-400">{item.unit}</span>
                      </td>
                      <td>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset",
                            out
                              ? "bg-red-50 text-red-700 ring-red-200"
                              : low
                                ? "bg-amber-50 text-amber-800 ring-amber-200"
                                : "bg-emerald-50 text-emerald-700 ring-emerald-200",
                          )}
                        >
                          <span className={cn("h-1.5 w-1.5 rounded-full", out ? "bg-red-500" : low ? "bg-amber-500" : "bg-emerald-500")} />
                          {out ? "Habis" : low ? "Menipis" : "Aman"}
                        </span>
                      </td>
                      <td className="hidden text-[10px] text-cocoa-400 xl:table-cell">{formatDateTime(item.updated_at)}</td>
                      <td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(item);
                              setFormOpen(true);
                            }}
                            className="flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[10px] font-semibold text-cocoa-600 transition hover:bg-cream-100 hover:text-cocoa-900"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Update
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa-400 transition hover:bg-red-50 hover:text-red-600"
                            aria-label={`Hapus ${item.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-cocoa-400">
        Halaman ini mengelola bahan baku. Stok produk jadi dikelola di halaman{" "}
        <a href="/admin/products" className="font-semibold text-cocoa-600 underline underline-offset-2">
          Products
        </a>{" "}
        dan berkurang otomatis setelah pembayaran diverifikasi. Bahan baku diperbarui manual.
      </p>

      {formOpen && (
        <InventoryFormModal
          item={editing}
          defaultThreshold={defaultThreshold}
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
        title="Hapus bahan baku?"
        description={
          deleteTarget
            ? `${deleteTarget.name} akan dihapus dari daftar persediaan. Tindakan ini tidak dapat dibatalkan.`
            : ""
        }
        confirmLabel="Hapus Bahan"
        onClose={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
    </>
  );
}

function InventoryFormModal({
  item,
  defaultThreshold,
  onClose,
  onSaved,
}: {
  item: InventoryItem | null;
  defaultThreshold: number;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [form, setForm] = useState({
    name: item?.name ?? "",
    quantity: item ? String(item.quantity) : "",
    unit: item?.unit ?? "gram",
    threshold: item ? String(item.low_stock_threshold) : String(defaultThreshold),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    if (error) setError("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (form.name.trim().length < 2) {
      setError("Nama bahan minimal 2 karakter.");
      return;
    }
    if (form.quantity === "" || Number(form.quantity) < 0) {
      setError("Jumlah stok tidak boleh negatif.");
      return;
    }
    if (!form.unit.trim()) {
      setError("Satuan wajib diisi.");
      return;
    }
    if (form.threshold === "" || Number(form.threshold) < 0) {
      setError("Batas minimum tidak boleh negatif.");
      return;
    }

    setSaving(true);
    setError("");
    const data = new FormData();
    data.set("id", item?.id ?? "");
    data.set("name", form.name.trim());
    data.set("quantity", form.quantity);
    data.set("unit", form.unit.trim());
    data.set("low_stock_threshold", form.threshold);

    const result = await saveInventoryAction(data);
    if (!result.ok) {
      setError(result.message);
      setSaving(false);
      return;
    }
    onSaved(result.message ?? "Stok disimpan.");
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto p-4">
      <div className="fixed inset-0 bg-cocoa-950/45 backdrop-blur-sm" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inventory-modal-title"
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-cocoa-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-cocoa-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-caramel-600">
              {item ? "Update Stok" : "Bahan Baru"}
            </p>
            <h2 id="inventory-modal-title" className="mt-0.5 font-display text-2xl text-cocoa-950">
              {item ? item.name : "Tambah Bahan Baku"}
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
              <label htmlFor="inventory-name" className="label">Nama Bahan <span className="text-red-500">*</span></label>
              <input
                id="inventory-name"
                className="field"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                placeholder="Contoh: Dark Chocolate Couverture"
                maxLength={60}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="inventory-quantity" className="label">Jumlah Stok <span className="text-red-500">*</span></label>
                <input
                  id="inventory-quantity"
                  className="field"
                  type="number"
                  min={0}
                  step="any"
                  value={form.quantity}
                  onChange={(event) => update("quantity", event.target.value)}
                  placeholder="0"
                  required
                />
              </div>
              <div>
                <label htmlFor="inventory-unit" className="label">Satuan <span className="text-red-500">*</span></label>
                <input
                  id="inventory-unit"
                  className="field"
                  list="inventory-units"
                  value={form.unit}
                  onChange={(event) => update("unit", event.target.value)}
                  placeholder="gram"
                  maxLength={20}
                  required
                />
                <datalist id="inventory-units">
                  <option value="gram" />
                  <option value="kg" />
                  <option value="ml" />
                  <option value="liter" />
                  <option value="butir" />
                  <option value="pcs" />
                  <option value="pack" />
                </datalist>
              </div>
            </div>

            <div>
              <label htmlFor="inventory-threshold" className="label">
                Batas Stok Menipis <span className="text-red-500">*</span>
              </label>
              <input
                id="inventory-threshold"
                className="field"
                type="number"
                min={0}
                step="any"
                value={form.threshold}
                onChange={(event) => update("threshold", event.target.value)}
                required
              />
              <p className="mt-1 text-[10px] leading-relaxed text-cocoa-400">
                Peringatan muncul saat stok tersisa sama dengan atau di bawah angka ini.
              </p>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[11px] leading-relaxed text-red-700">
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
              {saving ? "Menyimpan..." : item ? "Simpan Stok" : "Tambah Bahan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
