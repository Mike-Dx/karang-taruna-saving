import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { canManageSavings } from "@/lib/types";
import { ImportForm } from "@/components/import-form";

export const dynamic = "force-dynamic";

export default async function ImportPage() {
  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) redirect("/savings");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Import from Google Sheets</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Bulk-add deposits from a shared Google Sheet.
        </p>
      </div>
      <ImportForm />
    </div>
  );
}
