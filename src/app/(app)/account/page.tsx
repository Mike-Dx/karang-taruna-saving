import { requireProfile } from "@/lib/auth";
import { ChangePasswordForm } from "@/components/change-password-form";

export default async function AccountPage() {
  const profile = await requireProfile();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Signed in as{" "}
          <span className="money text-ink">@{profile.username}</span>. You sign
          in with your username — this only changes your password.
        </p>
      </div>

      <ChangePasswordForm />
    </div>
  );
}
