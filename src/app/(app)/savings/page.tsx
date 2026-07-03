import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canManageSavings, type SavingRow } from "@/lib/types";
import { SavingsTable } from "@/components/savings-table";
import { Button } from "@/components/ui";
import { PlusCircle, FileSpreadsheet } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SavingsPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data } = await supabase
    .from("savings")
    .select("*, member:profiles!savings_member_id_fkey(id, full_name)")
    .order("saved_at", { ascending: false })
    .order("created_at", { ascending: false });

  const rows = (data ?? []) as SavingRow[];
  const manage = canManageSavings(profile.role);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Savings</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {manage
              ? "Every deposit recorded for the group."
              : "Your recorded deposits."}
          </p>
        </div>
        {manage && (
          <div className="flex gap-2">
            <Link href="/savings/import">
              <Button variant="secondary">
                <FileSpreadsheet size={16} /> Import
              </Button>
            </Link>
            <Link href="/savings/new">
              <Button>
                <PlusCircle size={16} /> Record deposit
              </Button>
            </Link>
          </div>
        )}
      </div>

      <SavingsTable rows={rows} canManage={manage} />
    </div>
  );
}
