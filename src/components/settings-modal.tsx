"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Settings, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { setLocale } from "@/lib/i18n/actions";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/dictionaries";

export function SettingsModal() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Portal target only exists on the client.
  useEffect(() => setMounted(true), []);

  function choose(next: Locale) {
    if (next === locale) return;
    startTransition(async () => {
      await setLocale(next);
      router.refresh();
    });
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title={t("header.settings")}
        className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-pine-soft hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-pine"
      >
        <Settings size={15} />
        <span className="hidden sm:inline">{t("header.settings")}</span>
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t("settings.title")}
          >
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-lg border border-line bg-surface p-5 shadow-lg">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-soft">
                {t("settings.title")}
              </h2>
              <button
                onClick={() => setOpen(false)}
                className="rounded p-1 text-ink-soft hover:bg-paper"
                title={t("settings.close")}
              >
                <X size={16} />
              </button>
            </div>

            {/* Language */}
            <div className="mb-6">
              <p className="text-sm font-medium text-ink">
                {t("settings.language")}
              </p>
              <p className="mb-2 text-xs text-ink-soft">
                {t("settings.languageHelp")}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {LOCALES.map((l) => {
                  const active = l === locale;
                  return (
                    <button
                      key={l}
                      onClick={() => choose(l)}
                      disabled={isPending}
                      aria-pressed={active}
                      className={`rounded-md border px-3 py-2 text-sm transition-colors disabled:opacity-50 ${
                        active
                          ? "border-pine bg-pine-soft font-medium text-pine-dark"
                          : "border-line bg-surface text-ink-soft hover:border-pine hover:text-pine"
                      }`}
                    >
                      {LOCALE_LABELS[l]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Account */}
            <div className="border-t border-line pt-4">
              <p className="mb-2 text-sm font-medium text-ink">
                {t("settings.account")}
              </p>
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm text-ink-soft transition-colors hover:border-pine hover:text-pine"
              >
                <KeyRound size={15} />
                <span>{t("settings.changePassword")}</span>
              </Link>
              <p className="mt-1.5 text-xs text-ink-soft">
                {t("settings.changePasswordHelp")}
              </p>
            </div>
          </div>
          </div>,
          document.body
        )}
    </>
  );
}
