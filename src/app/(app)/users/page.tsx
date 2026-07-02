import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { canManageUsers, type Profile } from "@/lib/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { UsersManager } from "@/components/users-manager";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const profile = await requireProfile();
  if (!canManageUsers(profile.role)) redirect("/dashboard");

  // Admin client so we can join auth emails onto profiles.
  const admin = createAdminClient();
  const [{ data: profiles }, { data: authList }] = await Promise.all([
    admin.from("profiles").select("*").order("full_name"),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);

  const emailById = new Map(
    (authList?.users ?? []).map((u) => [u.id, u.email ?? ""])
  );

  const users = ((profiles ?? []) as Profile[]).map((p) => ({
    ...p,
    email: emailById.get(p.id) ?? "",
  }));

  return <UsersManager users={users} myId={profile.id} />;
}
