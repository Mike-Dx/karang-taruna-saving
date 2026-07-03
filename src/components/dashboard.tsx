"use client";

import { useRef } from "react";
import type { MemberTotal, Via } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { formatDate, formatMoney } from "@/lib/format";
import { exportImage } from "@/lib/export";
import { Badge, Button, Card } from "@/components/ui";
import { Banknote, FileImage, Landmark, Smartphone } from "lucide-react";

const viaIcons: Record<Via, React.ReactNode> = {
  cash: <Banknote size={16} />,
  transfer: <Landmark size={16} />,
  ewallet: <Smartphone size={16} />,
};

export function Dashboard({
  profileName,
  isAdmin,
  grandTotal,
  entryCount,
  viaTotals,
  memberTotals,
}: {
  profileName: string;
  isAdmin: boolean;
  grandTotal: number;
  entryCount: number;
  viaTotals: Record<Via, number>;
  memberTotals: MemberTotal[];
}) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {isAdmin
              ? t("dashboard.groupLedger")
              : t("dashboard.hi", { name: profileName.split(" ")[0] })}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {isAdmin
              ? t("dashboard.adminSubtitle")
              : t("dashboard.memberSubtitle")}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            widgetRef.current && exportImage(widgetRef.current, "ledger")
          }
        >
          <FileImage size={14} /> {t("dashboard.saveAsImage")}
        </Button>
      </div>

      <div ref={widgetRef} className="space-y-6">
        {/* Signature widget: the passbook total */}
        <div
          style={{ backgroundColor: "var(--color-pine-dark)" }}
          className="relative overflow-hidden rounded-lg p-6 text-white shadow-[0_1px_2px_rgba(23,36,31,0.04)] sm:p-8"
        >
          <div
            aria-hidden
            className="money pointer-events-none absolute -right-4 -top-6 select-none text-[9rem] font-bold leading-none text-white/5"
          >
            Rp
          </div>
          <p className="money text-[11px] uppercase tracking-[0.3em] text-white/60">
            {t("dashboard.groupTotalLabel")}
          </p>
          <p className="money mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            {formatMoney(grandTotal)}
          </p>
          <p className="mt-2 text-sm text-white/60">
            {t("dashboard.summary", {
              deposits: entryCount,
              members: memberTotals.length,
            })}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/15 pt-4">
            {(Object.keys(viaTotals) as Via[]).map((via) => (
              <div key={via}>
                <p className="flex items-center gap-1.5 text-xs text-white/60">
                  {viaIcons[via]} {t(`via.${via}`)}
                </p>
                <p className="money mt-1 text-sm font-medium sm:text-base">
                  {formatMoney(viaTotals[via])}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Per-member totals */}
        <Card>
          <div className="ledger-row flex items-center justify-between px-4 py-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
              {t("dashboard.perMember")}
            </h2>
          </div>
          {memberTotals.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-ink-soft">
              {t("dashboard.noMembers")}
            </p>
          )}
          <ul>
            {memberTotals.map((m, i) => (
              <li
                key={m.member_id}
                className="ledger-row flex items-center justify-between gap-3 px-4 py-3 last:border-b-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="money w-6 shrink-0 text-right text-xs text-ink-soft/60">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {m.full_name}
                      {!m.is_active && (
                        <Badge tone="neutral" className="ml-2">
                          {t("dashboard.inactive")}
                        </Badge>
                      )}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {t("dashboard.memberLine", {
                        count: m.entry_count,
                        date: formatDate(m.last_saved_at),
                      })}
                    </p>
                  </div>
                </div>
                <span className="money shrink-0 text-sm font-semibold">
                  {formatMoney(Number(m.total_amount))}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
