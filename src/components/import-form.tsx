"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  importFromSheet,
  type ImportState,
} from "@/app/(app)/savings/import-actions";
import { Button, Card, Input, Label } from "@/components/ui";
import { CheckCircle2, FileSpreadsheet, TriangleAlert } from "lucide-react";

export function ImportForm() {
  const [state, formAction, pending] = useActionState<ImportState, FormData>(
    importFromSheet,
    null
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="self-start p-6">
        <form action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="url">Google Sheets link</Label>
            <Input
              id="url"
              name="url"
              type="url"
              required
              placeholder="https://docs.google.com/spreadsheets/d/…"
            />
            <p className="mt-1.5 text-xs text-ink-soft">
              Paste the full URL from your browser. The tab currently open in the
              link (its <span className="money">gid</span>) is the one imported.
            </p>
          </div>

          {state?.error && (
            <p className="flex items-start gap-2 rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">
              <TriangleAlert size={14} className="mt-0.5 shrink-0" />
              <span>{state.error}</span>
            </p>
          )}

          {typeof state?.imported === "number" && !state.error && (
            <div className="rounded-md bg-pine-soft px-3 py-3 text-sm text-pine-dark">
              <p className="flex items-center gap-2 font-medium">
                <CheckCircle2 size={16} />
                Imported {state.imported} of {state.total} rows.
              </p>
            </div>
          )}

          {state?.skipped && state.skipped.length > 0 && (
            <div className="rounded-md border border-line bg-paper px-3 py-3">
              <p className="mb-2 text-xs font-semibold text-ink-soft">
                {state.skipped.length} row(s) skipped:
              </p>
              <ul className="max-h-48 space-y-1 overflow-y-auto text-xs text-ink-soft">
                {state.skipped.map((s) => (
                  <li key={s.row} className="flex gap-2">
                    <span className="money shrink-0 text-danger">
                      Row {s.row}
                    </span>
                    <span>{s.reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={pending}>
              <FileSpreadsheet size={16} />
              {pending ? "Importing…" : "Import deposits"}
            </Button>
            <Link href="/savings">
              <Button type="button" variant="ghost">
                Back to list
              </Button>
            </Link>
          </div>
        </form>
      </Card>

      {/* Instructions */}
      <Card className="self-start p-5 text-sm">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          Sheet format
        </h2>
        <p className="text-ink-soft">
          The first row must be headers. Required columns (any of these names
          work):
        </p>
        <ul className="mt-2 space-y-1.5 text-xs text-ink-soft">
          <li>
            <span className="money text-ink">member</span> — username or full
            name (also: name, nama, username)
          </li>
          <li>
            <span className="money text-ink">amount</span> — numbers only, e.g.
            50000 (also: nominal, jumlah)
          </li>
          <li>
            <span className="money text-ink">date</span> — yyyy-mm-dd or
            dd/mm/yyyy (also: tanggal, tgl)
          </li>
          <li>
            <span className="money text-ink">via</span> — cash / transfer /
            ewallet (also: tunai, tf, dompet)
          </li>
          <li>
            <span className="money text-ink">note</span> — optional (also:
            catatan, keterangan)
          </li>
        </ul>
        <div className="mt-4 rounded-md bg-brass-soft px-3 py-2 text-xs text-brass">
          <p className="font-medium">Make the sheet readable first</p>
          <p className="mt-1">
            In Google Sheets: Share → General access → “Anyone with the link” →
            Viewer.
          </p>
        </div>
      </Card>
    </div>
  );
}
