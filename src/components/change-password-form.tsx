"use client";

import { useActionState } from "react";
import {
  changeOwnPassword,
  type PasswordActionState,
} from "@/app/(app)/account/actions";
import { Button, Card, Input, Label } from "@/components/ui";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState<
    PasswordActionState,
    FormData
  >(changeOwnPassword, null);

  return (
    <Card className="max-w-md p-5">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-ink-soft">
        Change password
      </h2>
      {/* key resets the inputs after a successful change */}
      <form
        action={formAction}
        key={state?.ok ? "changed" : "form"}
        className="space-y-3"
      >
        <div>
          <Label htmlFor="current-password">Current password</Label>
          <Input
            id="current-password"
            name="current_password"
            type="password"
            required
            autoComplete="current-password"
          />
        </div>
        <div>
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            name="new_password"
            type="password"
            required
            minLength={6}
            placeholder="At least 6 characters"
            autoComplete="new-password"
          />
        </div>
        <div>
          <Label htmlFor="confirm-password">Confirm new password</Label>
          <Input
            id="confirm-password"
            name="confirm_password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
          />
        </div>

        {state?.error && (
          <p className="rounded-md bg-danger-soft px-3 py-2 text-xs text-danger">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p className="rounded-md bg-pine-soft px-3 py-2 text-xs text-pine-dark">
            Password updated. Use it next time you sign in.
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Updating…" : "Update password"}
        </Button>
      </form>
    </Card>
  );
}
