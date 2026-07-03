"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n/context";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const router = useRouter();
  const { t } = useI18n();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={signOut}
      className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-danger"
      title={t("header.signOut")}
    >
      <LogOut size={15} />
      <span className="hidden sm:inline">{t("header.signOut")}</span>
    </button>
  );
}
