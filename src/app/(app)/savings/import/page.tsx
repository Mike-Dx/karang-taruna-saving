import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { canManageSavings } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { ImportForm } from "@/components/import-form";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) redirect("/savings");
  const { t } = await getT();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("import.title")}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t("import.subtitle")}</p>
      </div>
      <ImportForm />
    </div>
  );
}
