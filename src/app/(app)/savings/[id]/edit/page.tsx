import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canManageSavings, type Saving } from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { updateSaving } from "@/app/(app)/savings/actions";
import { SavingForm } from "@/components/saving-form";

export const dynamic = "force-dynamic";

export default async function EditSavingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) redirect("/savings");
  const { t } = await getT();

  const supabase = await createClient();
  const [{ data: saving }, { data: members }] = await Promise.all([
    supabase.from("savings").select("*").eq("id", id).single(),
    supabase
      .from("profiles")
      .select("id, full_name")
      .order("full_name"),
  ]);

  if (!saving) notFound();

  const boundUpdate = updateSaving.bind(null, id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{t("edit.title")}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t("edit.subtitle")}</p>
      </div>
      <SavingForm
        members={members ?? []}
        action={boundUpdate}
        initial={saving as Saving}
      />
    </div>
  );
}
