"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  importFromSheet,
  type ImportState,
} from "@/app/(app)/savings/import-actions";
import { useI18n } from "@/lib/i18n/context";
import { Button, Card, Input, Label } from "@/components/ui";
import { CheckCircle2, FileSpreadsheet, TriangleAlert } from "lucide-react";

export function ImportForm() {
  const [state, formAction, pending] = useActionState<ImportState, FormData>(
    importFromSheet,
    null
  );
  const { t } = useI18n();

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="self-start p-6">
        <form action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="url">{t("importForm.sheetLink")}</Label>
            <Input
              id="url"
              name="url"
              type="url"
              required
              placeholder="https://docs.google.com/spreadsheets/d/…"
            />
            <p className="mt-1.5 text-xs text-ink-soft">
              {t("importForm.urlHelpPre")}
              <span className="money">gid</span>
              {t("importForm.urlHelpPost")}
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
                {t("importForm.imported", {
                  imported: state.imported,
                  total: state.total ?? 0,
                })}
              </p>
            </div>
          )}

          {state?.skipped && state.skipped.length > 0 && (
            <div className="rounded-md border border-line bg-paper px-3 py-3">
              <p className="mb-2 text-xs font-semibold text-ink-soft">
                {t("importForm.skippedHeader", { count: state.skipped.length })}
              </p>
              <ul className="max-h-48 space-y-1 overflow-y-auto text-xs text-ink-soft">
                {state.skipped.map((s) => (
                  <li key={s.row} className="flex gap-2">
                    <span className="money shrink-0 text-danger">
                      {t("importForm.row", { n: s.row })}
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
              {pending ? t("importForm.importing") : t("importForm.importDeposits")}
            </Button>
            <Link href="/savings">
              <Button type="button" variant="ghost">
                {t("importForm.backToList")}
              </Button>
            </Link>
          </div>
        </form>
      </Card>

      {/* Instructions */}
      <Card className="self-start p-5 text-sm">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">
          {t("importForm.sheetFormat")}
        </h2>
        <p className="text-ink-soft">{t("importForm.formatIntro")}</p>
        <ul className="mt-2 space-y-1.5 text-xs text-ink-soft">
          <li>
            <span className="money text-ink">member</span>{" "}
            {t("importForm.colMember")}
          </li>
          <li>
            <span className="money text-ink">amount</span>{" "}
            {t("importForm.colAmount")}
          </li>
          <li>
            <span className="money text-ink">date</span>{" "}
            {t("importForm.colDate")}
          </li>
          <li>
            <span className="money text-ink">via</span>{" "}
            {t("importForm.colVia")}
          </li>
          <li>
            <span className="money text-ink">note</span>{" "}
            {t("importForm.colNote")}
          </li>
        </ul>
        <div className="mt-4 rounded-md bg-brass-soft px-3 py-2 text-xs text-brass">
          <p className="font-medium">{t("importForm.makeReadable")}</p>
          <p className="mt-1">{t("importForm.makeReadableHelp")}</p>
        </div>
      </Card>
    </div>
  );
}
