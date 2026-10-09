import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import { LogOut } from "lucide-react";

async function signOut() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

// Server component + server action: the browser never talks to Supabase.
export async function SignOutButton() {
  const { t } = await getT();

  return (
    <form action={signOut}>
      <button
        type="submit"
        className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-danger"
        title={t("header.signOut")}
      >
        <LogOut size={15} />
        <span className="hidden sm:inline">{t("header.signOut")}</span>
      </button>
    </form>
  );
}
