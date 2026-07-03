"use client";

import { useRef } from "react";
import type { MemberTotal, Via } from "@/lib/types";
import { VIA_LABELS } from "@/lib/types";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {isAdmin ? "Group ledger" : `Hi, ${profileName.split(" ")[0]}`}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {isAdmin
              ? "Everything the group has saved, at a glance."
              : "Your savings with the group so far."}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            widgetRef.current && exportImage(widgetRef.current, "ledger")
          }
        >
          <FileImage size={14} /> Save as image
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
            Total saldo kelompok
          </p>
          <p className="money mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            {formatMoney(grandTotal)}
          </p>
          <p className="mt-2 text-sm text-white/60">
            {entryCount} deposits · {memberTotals.length} members
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/15 pt-4">
            {(Object.keys(viaTotals) as Via[]).map((via) => (
              <div key={via}>
                <p className="flex items-center gap-1.5 text-xs text-white/60">
                  {viaIcons[via]} {VIA_LABELS[via]}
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
              Per member
            </h2>
          </div>
          {memberTotals.length === 0 && (
            <p className="px-4 py-10 text-center text-sm text-ink-soft">
              No members yet. Add members from the Users page, then record the
              first deposit.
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
                          inactive
                        </Badge>
                      )}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {m.entry_count} deposits · last{" "}
                      {formatDate(m.last_saved_at)}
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
