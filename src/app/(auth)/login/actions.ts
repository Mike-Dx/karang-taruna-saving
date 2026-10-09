"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { TranslationKey } from "@/lib/i18n/dictionaries";

/**
 * The action returns a translation key, not a sentence -  the login page is
 * rendered in the caller's locale and does the `t()` itself.
 */
export type LoginErrorKey = Extract<TranslationKey, `login.error.${string}`>;
export type LoginState = { errorKey?: LoginErrorKey } | null;

/** Wrong username *or* wrong password -  deliberately indistinguishable. */
const CREDENTIALS: LoginErrorKey = "login.error.credentials";

/**
 * Map a thrown/returned Supabase failure onto a key. Anything that isn't a
 * plain "bad password" gets its own message so a member can tell the
 * difference between mistyping and the database being unreachable.
 */
function classify(err: unknown, context: string): LoginErrorKey {
  // Full detail stays on the server; the browser only sees the key.
  console.error(`[login] ${context}:`, err);

  const e = err as {
    status?: number;
    code?: string;
    message?: string;
    name?: string;
  } | null;
  const code = e?.code ?? "";
  const message = (e?.message ?? "").toLowerCase();
  const status = typeof e?.status === "number" ? e.status : undefined;

  // supabase-js surfaces network failures as status 0 / AuthRetryableFetchError,
  // and postgrest-js passes the raw `TypeError: fetch failed` through as message.
  if (
    status === 0 ||
    e?.name === "AuthRetryableFetchError" ||
    e?.name === "TypeError" ||
    message.includes("fetch failed") ||
    message.includes("network") ||
    message.includes("econnrefused") ||
    message.includes("enotfound") ||
    message.includes("etimedout") ||
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT"
  ) {
    return "login.error.unavailable";
  }

  if (status === 429 || code === "over_request_rate_limit") {
    return "login.error.rateLimited";
  }

  if (code === "email_not_confirmed" || message.includes("not confirmed")) {
    return "login.error.unconfirmed";
  }

  if (code === "user_banned" || code === "user_not_found") {
    return CREDENTIALS;
  }

  if (code === "invalid_credentials" || message.includes("invalid login")) {
    return CREDENTIALS;
  }

  // Postgres/PostgREST-side trouble: missing table, bad grant, pooler down.
  if (code.startsWith("42") || code.startsWith("28") || code === "PGRST301") {
    return "login.error.serverError";
  }

  if (status !== undefined && status >= 500) return "login.error.serverError";

  return "login.error.unexpected";
}

export async function loginWithUsername(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!username || !password) {
    return { errorKey: "login.error.missingFields" };
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    console.error("[login] missing Supabase environment variables");
    return { errorKey: "login.error.misconfigured" };
  }

  try {
    // Username → email lookup needs the service role, since the anon key
    // has no session yet at this point.
    const admin = createAdminClient();
    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id, is_active")
      .eq("username", username)
      .maybeSingle();

    // A failed *lookup* is not a failed password -  say so, otherwise a user
    // sits there retyping a correct password at a database that's down.
    if (profileError) {
      return { errorKey: classify(profileError, "profile lookup") };
    }

    if (!profile) return { errorKey: CREDENTIALS };

    const { data: authUser, error: lookupError } =
      await admin.auth.admin.getUserById(profile.id);

    if (lookupError) {
      return { errorKey: classify(lookupError, "auth user lookup") };
    }
    if (!authUser.user?.email) {
      console.error(`[login] profile ${profile.id} has no auth email`);
      return { errorKey: "login.error.serverError" };
    }

    // Sign in on the request-scoped server client so the session cookie
    // actually gets set on the response.
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: authUser.user.email,
      password,
    });

    if (error) {
      return { errorKey: classify(error, "sign in") };
    }

    // Deactivation is only revealed *after* the password checks out, so this
    // can't be used to probe which usernames exist. The session is dropped
    // again -  `requireProfile()` would bounce it anyway.
    if (!profile.is_active) {
      await supabase.auth.signOut();
      return { errorKey: "login.error.deactivated" };
    }
  } catch (err) {
    return { errorKey: classify(err, "unhandled") };
  }

  // Outside the try: `redirect()` works by throwing, and must not be caught.
  redirect("/dashboard");
}
