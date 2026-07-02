import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canManageSavings } from "@/lib/types";
import { createSaving } from "@/app/(app)/savings/actions";
import { SavingForm } from "@/components/saving-form";

export const dynamic = "force-dynamic";

export default async function NewSavingPage() {
  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) redirect("/savings");

  const supabase = await createClient();
  const { data: members } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("is_active", true)
    .order("full_name");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Record deposit</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Log money received from a member — cash, transfer, or e-wallet.
        </p>
      </div>
      <SavingForm members={members ?? []} action={createSaving} />
    </div>
  );
}
