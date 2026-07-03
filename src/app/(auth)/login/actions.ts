"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type LoginState = { error?: string } | null;

const GENERIC_ERROR = "Username or password doesn't match. Check both and try again.";

export async function loginWithUsername(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { error: "Enter your username and password." };
  }

  // Username → email lookup needs the service role, since the anon key
  // has no session yet at this point.
  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, is_active")
    .eq("username", username)
    .maybeSingle();

  if (!profile || !profile.is_active) {
    return { error: GENERIC_ERROR };
  }

  const { data: authUser, error: lookupError } =
    await admin.auth.admin.getUserById(profile.id);
  if (lookupError || !authUser.user?.email) {
    return { error: GENERIC_ERROR };
  }

  // Sign in on the request-scoped server client so the session cookie
  // actually gets set on the response.
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: authUser.user.email,
    password,
  });

  if (error) {
    return { error: GENERIC_ERROR };
  }

  redirect("/dashboard");
}
