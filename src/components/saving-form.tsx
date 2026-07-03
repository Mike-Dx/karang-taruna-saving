"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Profile, Saving } from "@/lib/types";
import { today } from "@/lib/format";
import { useI18n } from "@/lib/i18n/context";
import type { SavingActionState } from "@/app/(app)/savings/actions";
import { Button, Card, Input, Label, Select } from "@/components/ui";

const VIA_OPTIONS = [
  { value: "cash", labelKey: "via.cash" },
  { value: "transfer", labelKey: "via.transferLong" },
  { value: "ewallet", labelKey: "via.ewallet" },
] as const;

export function SavingForm({
  members,
  action,
  initial,
}: {
  members: Pick<Profile, "id" | "full_name">[];
  action: (
    prev: SavingActionState,
    formData: FormData
  ) => Promise<SavingActionState>;
  initial?: Saving;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const { t } = useI18n();

  return (
    <Card className="max-w-lg p-6">
      <form action={formAction} className="space-y-4">
        <div>
          <Label htmlFor="member_id">{t("form.member")}</Label>
          <Select
            id="member_id"
            name="member_id"
            required
            defaultValue={initial?.member_id ?? ""}
          >
            <option value="" disabled>
              {t("form.chooseMember")}
            </option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.full_name}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="amount">{t("form.amountIDR")}</Label>
            <Input
              id="amount"
              name="amount"
              type="number"
              inputMode="numeric"
              min={1}
              step="any"
              required
              placeholder="50000"
              defaultValue={initial ? Number(initial.amount) : ""}
              className="money"
            />
          </div>
          <div>
            <Label htmlFor="saved_at">{t("form.date")}</Label>
            <Input
              id="saved_at"
              name="saved_at"
              type="date"
              required
              defaultValue={initial?.saved_at ?? today()}
            />
          </div>
        </div>

        <fieldset>
          <legend className="mb-1.5 block text-xs font-medium text-ink-soft">
            {t("form.receivedVia")}
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {VIA_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center justify-center rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink-soft transition-colors hover:border-pine has-[:checked]:border-pine has-[:checked]:bg-pine-soft has-[:checked]:font-medium has-[:checked]:text-pine-dark has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-pine/30"
              >
                <input
                  type="radio"
                  name="via"
                  value={opt.value}
                  required
                  defaultChecked={(initial?.via ?? "cash") === opt.value}
                  className="sr-only"
                />
                {t(opt.labelKey)}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <Label htmlFor="note">{t("form.noteOptional")}</Label>
          <Input
            id="note"
            name="note"
            placeholder={t("form.notePlaceholder")}
            defaultValue={initial?.note ?? ""}
          />
        </div>

        {state?.error && (
          <p className="rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">
            {state.error}
          </p>
        )}

        <div className="flex gap-2 pt-2">
          <Button type="submit" disabled={pending}>
            {pending
              ? t("form.saving")
              : initial
                ? t("form.saveChanges")
                : t("form.recordDeposit")}
          </Button>
          <Link href="/savings">
            <Button type="button" variant="ghost">
              {t("form.cancel")}
            </Button>
          </Link>
        </div>
      </form>
    </Card>
  );
}
