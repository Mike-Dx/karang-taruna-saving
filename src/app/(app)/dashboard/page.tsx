import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canManageSavings, type MemberTotal, type Via } from "@/lib/types";
import { Dashboard } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [{ data: totals }, { data: viaRows }] = await Promise.all([
    supabase
      .from("member_totals")
      .select("*")
      .order("total_amount", { ascending: false }),
    supabase.from("savings").select("via, amount"),
  ]);

  const isAdmin = canManageSavings(profile.role);
  // Members only see themselves in the per-member list; the view lists every
  // profile (RLS only hides other members' savings, not their profile row).
  const memberTotals = ((totals ?? []) as MemberTotal[]).filter(
    (m) => isAdmin || m.member_id === profile.id
  );

  const viaTotals: Record<Via, number> = { cash: 0, transfer: 0, ewallet: 0 };
  (viaRows ?? []).forEach((r) => {
    viaTotals[r.via as Via] += Number(r.amount);
  });

  const grandTotal = memberTotals.reduce(
    (sum, m) => sum + Number(m.total_amount),
    0
  );
  const entryCount = memberTotals.reduce(
    (sum, m) => sum + Number(m.entry_count),
    0
  );

  return (
    <Dashboard
      profileName={profile.full_name}
      isAdmin={isAdmin}
      grandTotal={grandTotal}
      entryCount={entryCount}
      viaTotals={viaTotals}
      memberTotals={memberTotals}
    />
  );
}
