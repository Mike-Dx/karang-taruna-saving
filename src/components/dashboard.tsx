"use client";

import Link from "next/link";
import type { MemberTotal, Via } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { formatDate, formatMoney } from "@/lib/format";
import { Badge, Card } from "@/components/ui";
import { SummaryPanel } from "@/components/summary-panel";
import { ChevronRight } from "lucide-react";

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
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <SummaryPanel
        title={
          isAdmin
            ? t("dashboard.groupLedger")
            : t("dashboard.hi", { name: profileName.split(" ")[0] })
        }
        subtitle={
          isAdmin
            ? t("dashboard.adminSubtitle")
            : t("dashboard.memberSubtitle")
        }
        totalLabel={t("dashboard.groupTotalLabel")}
        total={grandTotal}
        caption={t("dashboard.summary", {
          deposits: entryCount,
          members: memberTotals.length,
        })}
        viaTotals={viaTotals}
        imageName="ledger"
      />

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
            <li key={m.member_id} className="ledger-row last:border-b-0">
              <Link
                href={`/members/${m.member_id}`}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-pine-soft/30"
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
                <span className="flex shrink-0 items-center gap-1.5">
                  <span className="money text-sm font-semibold">
                    {formatMoney(Number(m.total_amount))}
                  </span>
                  <ChevronRight
                    size={14}
                    className="text-ink-soft/50"
                    aria-hidden
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
