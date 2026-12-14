"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import type { OrderWithItems } from "@/lib/types";
import {
  formatDate,
  formatDateTime,
  formatIDR,
  formatPhoneDisplay,
  formatTime,
  PAYMENT_METHOD_LABEL,
  PAYMENT_STATUS_META,
} from "@/lib/utils";

export function ReceiptDownloadButton({ order }: { order: OrderWithItems }) {
  const [loading, setLoading] = useState(false);

  async function download() {
    if (loading) return;
    setLoading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a5" });
      const width = doc.internal.pageSize.getWidth();
      const margin = 14;
      const contentWidth = width - margin * 2;
      const cocoa: [number, number, number] = [51, 28, 18];
      const caramel: [number, number, number] = [176, 125, 79];
      const muted: [number, number, number] = [120, 100, 88];

      // Header band
      doc.setFillColor(...cocoa);
      doc.rect(0, 0, width, 34, "F");
      doc.setTextColor(253, 250, 245);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(17);
      doc.text("FONDANTÉ CHOCOLATE", margin, 15);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(200, 155, 106);
      doc.text("by Gungraka  ·  Handcrafted in Yogyakarta", margin, 21);
      doc.setTextColor(233, 216, 192);
      doc.setFontSize(8);
      doc.text("STRUK DIGITAL", width - margin, 15, { align: "right" });

      let y = 42;
      doc.setTextColor(...muted);
      doc.setFontSize(7);
      doc.text("KODE PESANAN", margin, y);
      doc.text("TANGGAL TRANSAKSI", width - margin, y, { align: "right" });

      doc.setTextColor(...cocoa);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.text(order.order_number, margin, y + 5);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.text(formatDateTime(order.created_at), width - margin, y + 5, { align: "right" });

      y += 13;
      doc.setTextColor(...muted);
      doc.setFontSize(7);
      doc.text("CUSTOMER", margin, y);
      doc.setTextColor(...cocoa);
      doc.setFontSize(9.5);
      doc.text(order.customer_name, margin, y + 4.5);
      doc.setFontSize(8);
      doc.setTextColor(...muted);
      doc.text(formatPhoneDisplay(order.customer_phone), margin, y + 8.5);

      y += 14;
      doc.setDrawColor(234, 221, 210);
      doc.line(margin, y, width - margin, y);
      y += 6;

      // Items header
      doc.setFontSize(7);
      doc.setTextColor(...muted);
      doc.text("PRODUK", margin, y);
      doc.text("QTY", 96, y, { align: "center" });
      doc.text("HARGA", 118, y, { align: "right" });
      doc.text("SUBTOTAL", width - margin, y, { align: "right" });
      y += 3;
      doc.line(margin, y, width - margin, y);
      y += 5;

      doc.setFontSize(8.5);
      for (const item of order.items) {
        doc.setTextColor(...cocoa);
        doc.setFont("helvetica", "bold");
        const name = item.product_name.length > 26
          ? `${item.product_name.slice(0, 25)}…`
          : item.product_name;
        doc.text(name, margin, y);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(...muted);
        doc.text(String(item.quantity), 96, y, { align: "center" });
        doc.text(formatIDR(item.unit_price), 118, y, { align: "right" });
        doc.setTextColor(...cocoa);
        doc.text(formatIDR(item.subtotal), width - margin, y, { align: "right" });
        y += 5.5;
        if (y > 168) {
          doc.addPage();
          y = 18;
        }
      }

      y += 1;
      doc.setDrawColor(234, 221, 210);
      doc.line(margin, y, width - margin, y);
      y += 6;

      // Totals
      const row = (label: string, value: string, bold = false) => {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(bold ? 10 : 8.5);
        doc.setTextColor(...(bold ? cocoa : muted));
        doc.text(label, margin, y);
        doc.setTextColor(...cocoa);
        doc.text(value, width - margin, y, { align: "right" });
        y += bold ? 6 : 4.5;
      };
      row("Subtotal", formatIDR(order.subtotal));
      row(
        order.delivery_method === "delivery" ? "Biaya Pengantaran" : "Pengambilan",
        order.delivery_fee > 0 ? formatIDR(order.delivery_fee) : "Gratis",
      );
      if (order.discount > 0) row(`Diskon Poin (${order.points_used} poin)`, `-${formatIDR(order.discount)}`);

      doc.setFillColor(253, 250, 245);
      doc.roundedRect(margin, y - 3, contentWidth, 10, 2, 2, "F");
      row("GRAND TOTAL", formatIDR(order.total), true);

      y += 2;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...muted);
      doc.text("Metode Pembayaran", margin, y);
      doc.text("Status Pembayaran", margin, y + 4.5);
      doc.setTextColor(...cocoa);
      doc.text(PAYMENT_METHOD_LABEL[order.payment_method], 62, y);
      doc.text(PAYMENT_STATUS_META[order.payment_status].label, 62, y + 4.5);
      y += 11;

      doc.setTextColor(...muted);
      doc.setFontSize(7);
      doc.text(
        order.delivery_method === "delivery" ? "ALAMAT PENGANTARAN" : "PENGAMBILAN",
        margin,
        y,
      );
      doc.setTextColor(...cocoa);
      doc.setFontSize(8);
      if (order.delivery_method === "delivery") {
        const address = `${order.recipient_name}  ·  ${formatPhoneDisplay(order.recipient_phone)}`;
        doc.text(address, margin, y + 4.5);
        const lines = doc.splitTextToSize(order.delivery_address, contentWidth);
        doc.text(lines.slice(0, 3), margin, y + 9);
        y += 9 + lines.slice(0, 3).length * 4;
        if (order.delivery_notes) {
          doc.setTextColor(...muted);
          doc.text(`Catatan kurir: ${order.delivery_notes}`, margin, y + 3);
          y += 6;
        }
      } else {
        doc.text("Ambil langsung di toko Fondanté Chocolate.", margin, y + 4.5);
        y += 9;
      }

      y += 4;
      doc.setTextColor(...muted);
      doc.setFontSize(8);
      doc.text(
        `Dibutuhkan: ${formatDate(order.needed_date)} pukul ${formatTime(order.needed_time)} WIB`,
        margin,
        y,
      );
      y += 5;
      doc.text("Terima kasih telah memesan. Dibuat fresh dengan cokelat pilihan.", margin, y);

      doc.setDrawColor(234, 221, 210);
      doc.line(margin, y + 6, width - margin, y + 6);
      doc.setFontSize(7);
      doc.setTextColor(...caramel);
      doc.text("FONDANTÉ CHOCOLATE  ·  fondante-chococlatte.vercel.app", width / 2, y + 11, {
        align: "center",
      });

      doc.save(`Struk-${order.order_number}.pdf`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={download}
      disabled={loading}
      className="btn-secondary btn-sm"
    >
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
      {loading ? "Menyiapkan PDF..." : "Unduh Struk PDF"}
    </button>
  );
}
