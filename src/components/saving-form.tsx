"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Profile, Saving } from "@/lib/types";
import { today } from "@/lib/format";
import type { SavingActionState } from "@/app/(app)/savings/actions";
import { Button, Card, Input, Label, Select } from "@/components/ui";

const VIA_OPTIONS = [
  { value: "cash", label: "Cash" },
  { value: "transfer", label: "Bank transfer" },
  { value: "ewallet", label: "E-wallet" },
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

  return (
    <Card className="max-w-lg p-6">
      <form action={formAction} className="space-y-4">
        <div>
          <Label htmlFor="member_id">Member</Label>
          <Select
            id="member_id"
            name="member_id"
            required
            defaultValue={initial?.member_id ?? ""}
          >
            <option value="" disabled>
              Choose a member…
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
            <Label htmlFor="amount">Amount (IDR)</Label>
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
            <Label htmlFor="saved_at">Date</Label>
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
            Received via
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
                {opt.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <Label htmlFor="note">Note (optional)</Label>
          <Input
            id="note"
            name="note"
            placeholder="e.g. arisan minggu ke-3"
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
              ? "Saving…"
              : initial
                ? "Save changes"
                : "Record deposit"}
          </Button>
          <Link href="/savings">
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </Card>
  );
}
