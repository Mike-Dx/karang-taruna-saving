"use client";

import { useActionState } from "react";
import { loginWithUsername, type LoginState } from "./actions";
import { useI18n } from "@/lib/i18n/context";
import { Button, Card, Input, Label } from "@/components/ui";

export default function LoginPage() {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    loginWithUsername,
    null
  );

  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="money text-xs uppercase tracking-[0.3em] text-pine">
            Buku Kas
          </p>
          <h1 className="mt-2 text-3xl font-semibold">{t("login.title")}</h1>
          <p className="mt-1 text-sm text-ink-soft">{t("login.subtitle")}</p>
        </div>

        <Card className="p-6">
          <form action={formAction} className="space-y-4">
            <div>
              <Label htmlFor="username">{t("login.username")}</Label>
              <Input
                id="username"
                name="username"
                autoComplete="username"
                required
                autoCapitalize="off"
                autoCorrect="off"
              />
            </div>
            <div>
              <Label htmlFor="password">{t("login.password")}</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>

            {state?.errorKey && (
              <p
                role="alert"
                className="rounded-md bg-danger-soft px-3 py-2 text-xs text-danger"
              >
                {t(state.errorKey)}
              </p>
            )}

            <Button type="submit" disabled={pending} className="w-full">
              {pending ? t("login.signingIn") : t("login.signIn")}
            </Button>
          </form>
        </Card>

        <p className="mt-4 text-center text-xs text-ink-soft">
          {t("login.noAccount")}
        </p>
      </div>
    </main>
  );
}
