"use client";

import type { SavingRow } from "@/lib/types";
import { VIA_LABELS } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/format";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function stamp() {
  return new Date().toISOString().slice(0, 10);
}

function toTableRows(rows: SavingRow[]) {
  return rows.map((r) => ({
    member: r.member?.full_name ?? "—",
    amount: Number(r.amount),
    date: r.saved_at,
    via: VIA_LABELS[r.via],
    note: r.note ?? "",
  }));
}

/** Export the visible rows as an .xlsx workbook (exceljs). */
export async function exportExcel(rows: SavingRow[]) {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Savings");

  ws.columns = [
    { header: "Member", key: "member", width: 28 },
    { header: "Amount (IDR)", key: "amount", width: 18 },
    { header: "Date", key: "date", width: 14 },
    { header: "Via", key: "via", width: 12 },
    { header: "Note", key: "note", width: 32 },
  ];

  ws.getRow(1).font = { bold: true };
  toTableRows(rows).forEach((r) => ws.addRow(r));
  ws.getColumn("amount").numFmt = "#,##0";

  const total = rows.reduce((sum, r) => sum + Number(r.amount), 0);
  const totalRow = ws.addRow({ member: "TOTAL", amount: total });
  totalRow.font = { bold: true };

  const buffer = await wb.xlsx.writeBuffer();
  downloadBlob(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `savings-${stamp()}.xlsx`
  );
}

/** Export the visible rows as a PDF table (jspdf + autotable). */
export async function exportPdf(rows: SavingRow[]) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF();
  const total = rows.reduce((sum, r) => sum + Number(r.amount), 0);

  doc.setFontSize(14);
  doc.text("Group Savings — Deposit List", 14, 16);
  doc.setFontSize(9);
  doc.setTextColor(110);
  doc.text(
    `Exported ${new Date().toLocaleString("id-ID")} · ${rows.length} entries · Total ${formatMoney(total)}`,
    14,
    22
  );

  autoTable(doc, {
    startY: 28,
    head: [["Member", "Amount", "Date", "Via", "Note"]],
    body: toTableRows(rows).map((r) => [
      r.member,
      formatMoney(r.amount),
      formatDate(r.date),
      r.via,
      r.note,
    ]),
    foot: [["Total", formatMoney(total), "", "", ""]],
    styles: { fontSize: 8 },
    headStyles: { fillColor: [14, 92, 73] },
    footStyles: { fillColor: [227, 239, 233], textColor: [10, 68, 55] },
    columnStyles: { 1: { halign: "right" } },
  });

  doc.save(`savings-${stamp()}.pdf`);
}

/** Snapshot any DOM element as a PNG (html-to-image). */
export async function exportImage(el: HTMLElement, name: string) {
  const { toPng } = await import("html-to-image");

  // html-to-image writes its `backgroundColor` option onto the captured
  // element's own style, not just behind it — so passing one would paint over
  // an element that already has a background (the pine total card, whose PNG
  // came out blank paper). Only supply the paper backdrop when the target is
  // itself transparent, e.g. the deposit-table wrapper.
  const own = getComputedStyle(el).backgroundColor;
  const isTransparent = own === "transparent" || own === "rgba(0, 0, 0, 0)";

  const dataUrl = await toPng(el, {
    ...(isTransparent ? { backgroundColor: "#f5f6f3" } : {}),
    pixelRatio: 2,
  });
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${name}-${stamp()}.png`;
  a.click();
}
