"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import type { SavingRow, Via } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { formatDate, formatMoney } from "@/lib/format";
import { exportExcel, exportImage, exportPdf } from "@/lib/export";
import { deleteSaving } from "@/app/(app)/savings/actions";
import { Badge, Button, Card, Input, Select, viaTone } from "@/components/ui";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  FileImage,
  FileSpreadsheet,
  FileText,
  Pencil,
  Trash2,
} from "lucide-react";

const col = createColumnHelper<SavingRow>();

export function SavingsTable({
  rows,
  canManage,
}: {
  rows: SavingRow[];
  canManage: boolean;
}) {
  const { t } = useI18n();
  const tableRef = useRef<HTMLDivElement>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [search, setSearch] = useState("");
  const [viaFilter, setViaFilter] = useState<"" | Via>("");
  const [memberFilter, setMemberFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [isPending, startTransition] = useTransition();

  const members = useMemo(() => {
    const map = new Map<string, string>();
    rows.forEach((r) => {
      if (r.member) map.set(r.member.id, r.member.full_name);
    });
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (viaFilter && r.via !== viaFilter) return false;
      if (memberFilter && r.member_id !== memberFilter) return false;
      if (dateFrom && r.saved_at < dateFrom) return false;
      if (dateTo && r.saved_at > dateTo) return false;
      if (q) {
        const hay =
          `${r.member?.full_name ?? ""} ${r.note ?? ""} ${r.amount}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, search, viaFilter, memberFilter, dateFrom, dateTo]);

  const total = useMemo(
    () => filtered.reduce((sum, r) => sum + Number(r.amount), 0),
    [filtered]
  );

  const columns = useMemo(
    () => [
      col.accessor((r) => r.member?.full_name ?? "-", {
        id: "member",
        header: t("table.colMember"),
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
      }),
      col.accessor((r) => Number(r.amount), {
        id: "amount",
        header: t("table.colAmount"),
        cell: (info) => (
          <span className="money">{formatMoney(info.getValue())}</span>
        ),
      }),
      col.accessor("saved_at", {
        header: t("table.colDate"),
        cell: (info) => formatDate(info.getValue()),
      }),
      col.accessor("via", {
        header: t("table.colVia"),
        cell: (info) => (
          <Badge tone={viaTone(info.getValue())}>
            {t(`via.${info.getValue()}`)}
          </Badge>
        ),
      }),
      col.accessor("note", {
        header: t("table.colNote"),
        enableSorting: false,
        cell: (info) => (
          <span className="text-ink-soft">{info.getValue() || ""}</span>
        ),
      }),
    ],
    [t]
  );

  const table = useReactTable({
    data: filtered,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  function handleDelete(id: string) {
    if (!confirm(t("table.deleteConfirm"))) return;
    startTransition(async () => {
      const res = await deleteSaving(id);
      if (res.error) alert(res.error);
    });
  }

  const sortedRows = table.getRowModel().rows.map((r) => r.original);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card className="grid grid-cols-2 gap-3 p-4 md:grid-cols-6">
        <div className="col-span-2">
          <Input
            placeholder={t("table.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t("table.search")}
          />
        </div>
        <Select
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
          aria-label={t("table.filterByMember")}
        >
          <option value="">{t("table.allMembers")}</option>
          {members.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
        <Select
          value={viaFilter}
          onChange={(e) => setViaFilter(e.target.value as "" | Via)}
          aria-label={t("table.filterByMethod")}
        >
          <option value="">{t("table.allMethods")}</option>
          <option value="cash">{t("via.cash")}</option>
          <option value="transfer">{t("via.transfer")}</option>
          <option value="ewallet">{t("via.ewallet")}</option>
        </Select>
        <Input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          aria-label={t("table.fromDate")}
        />
        <Input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          aria-label={t("table.toDate")}
        />
      </Card>

      {/* Export toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-soft">
          {t("table.summary", { shown: filtered.length, total: rows.length })} ·{" "}
          <span className="money font-medium text-ink">
            {formatMoney(total)}
          </span>
        </p>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportExcel(sortedRows)}
          >
            <FileSpreadsheet size={14} /> {t("table.excel")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportPdf(sortedRows)}
          >
            <FileText size={14} /> {t("table.pdf")}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              tableRef.current && exportImage(tableRef.current, "savings")
            }
          >
            <FileImage size={14} /> {t("table.image")}
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-x-auto">
        <div ref={tableRef}>
          <table className="w-full text-sm">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="ledger-row bg-paper/60">
                  {hg.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-soft"
                    >
                      {header.column.getCanSort() ? (
                        <button
                          className="inline-flex items-center gap-1 hover:text-pine"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {{
                            asc: <ArrowUp size={12} />,
                            desc: <ArrowDown size={12} />,
                          }[header.column.getIsSorted() as string] ?? (
                            <ArrowUpDown size={12} className="opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )
                      )}
                    </th>
                  ))}
                  {canManage && <th className="px-4 py-3" />}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length === 0 && (
                <tr>
                  <td
                    colSpan={canManage ? 6 : 5}
                    className="px-4 py-12 text-center text-sm text-ink-soft"
                  >
                    {t("table.noMatch")}
                  </td>
                </tr>
              )}
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="ledger-row hover:bg-pine-soft/30">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                  {canManage && (
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Link
                          href={`/savings/${row.original.id}/edit`}
                          className="rounded p-1.5 text-ink-soft hover:bg-pine-soft hover:text-pine"
                          title={t("table.edit")}
                        >
                          <Pencil size={14} />
                        </Link>
                        <button
                          onClick={() => handleDelete(row.original.id)}
                          disabled={isPending}
                          className="rounded p-1.5 text-ink-soft hover:bg-danger-soft hover:text-danger disabled:opacity-50"
                          title={t("table.delete")}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
            {filtered.length > 0 && (
              <tfoot>
                <tr className="bg-pine-soft/50">
                  <td className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-pine-dark">
                    {t("table.total")}
                  </td>
                  <td className="money px-4 py-3 font-semibold text-pine-dark">
                    {formatMoney(total)}
                  </td>
                  <td colSpan={canManage ? 4 : 3} />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>
    </div>
  );
}
