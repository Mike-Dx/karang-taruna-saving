"use client";

import { useRef } from "react";
import type { Via } from "@/lib/types";
import { useI18n } from "@/lib/i18n/context";
import { formatMoney } from "@/lib/format";
import { exportImage } from "@/lib/export";
import { Button } from "@/components/ui";
import { Banknote, FileImage, Landmark, Smartphone } from "lucide-react";

const viaIcons: Record<Via, React.ReactNode> = {
  cash: <Banknote size={16} />,
  transfer: <Landmark size={16} />,
  ewallet: <Smartphone size={16} />,
};

/**
 * Page heading plus the signature passbook total card, shared by the group
 * dashboard and the per-member page.
 *
 * Only the pine card is inside `widgetRef`, so "Save as image" captures the
 * summary on its own — whatever the page renders after this panel (member
 * list, deposit table) stays out of the PNG.
 */
export function SummaryPanel({
  title,
  subtitle,
  totalLabel,
  total,
  caption,
  viaTotals,
  imageName,
}: {
  title: string;
  subtitle: string;
  totalLabel: string;
  total: number;
  caption: string;
  viaTotals: Record<Via, number>;
  imageName: string;
}) {
  const widgetRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            widgetRef.current && exportImage(widgetRef.current, imageName)
          }
        >
          <FileImage size={14} /> {t("dashboard.saveAsImage")}
        </Button>
      </div>

      <div
        ref={widgetRef}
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
          {totalLabel}
        </p>
        <p className="money mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          {formatMoney(total)}
        </p>
        <p className="mt-2 text-sm text-white/60">{caption}</p>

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
    </div>
  );
}
