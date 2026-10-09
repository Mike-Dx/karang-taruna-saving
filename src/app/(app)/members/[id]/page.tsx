import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import {
  canManageSavings,
  type Profile,
  type SavingRow,
  type Via,
} from "@/lib/types";
import { getT } from "@/lib/i18n/server";
import { formatDate } from "@/lib/format";
import { SummaryPanel } from "@/components/summary-panel";
import { SavingsTable } from "@/components/savings-table";
import { ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MemberPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const profile = await requireProfile();
  const manage = canManageSavings(profile.role);
  // RLS would already hide another member's deposits, but an empty table reads
  // like a bug — refuse the page outright instead.
  if (!manage && id !== profile.id) notFound();

  const { t } = await getT();
  const supabase = await createClient();

  const [{ data: memberRow }, { data: savingsRows }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, username, role, is_active, created_at")
      .eq("id", id)
      .single(),
    supabase
      .from("savings")
      .select("*, member:profiles!savings_member_id_fkey(id, full_name)")
      .eq("member_id", id)
      .order("saved_at", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  if (!memberRow) notFound();

  const member = memberRow as Profile;
  const rows = (savingsRows ?? []) as SavingRow[];
  const total = rows.reduce((sum, r) => sum + Number(r.amount), 0);
  const lastSavedAt = rows[0]?.saved_at ?? null;

  const viaTotals: Record<Via, number> = { cash: 0, transfer: 0, ewallet: 0 };
  rows.forEach((r) => {
    viaTotals[r.via] += Number(r.amount);
  });

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-pine"
      >
        <ChevronLeft size={14} /> {t("member.back")}
      </Link>

      <SummaryPanel
        title={member.full_name}
        subtitle={t("member.subtitle", { name: member.full_name })}
        totalLabel={t("member.totalLabel")}
        total={total}
        caption={
          rows.length === 0
            ? t("member.noDeposits")
            : t("dashboard.memberLine", {
                count: rows.length,
                date: formatDate(lastSavedAt),
              })
        }
        viaTotals={viaTotals}
        imageName={`savings-${member.username}`}
      />

      <SavingsTable rows={rows} canManage={manage} />
    </div>
  );
}
