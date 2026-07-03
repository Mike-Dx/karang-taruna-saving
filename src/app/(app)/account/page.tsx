import { requireProfile } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { ChangePasswordForm } from "@/components/change-password-form";

export default async function AccountPage() {
  const profile = await requireProfile();
  const { t } = await getT();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("account.title")}</h1>
        <p className="mt-1 text-sm text-ink-soft">
          {t("account.signedInPre")}{" "}
          <span className="money text-ink">@{profile.username}</span>
          {t("account.signedInPost")}
        </p>
      </div>

      <ChangePasswordForm />
    </div>
  );
}
