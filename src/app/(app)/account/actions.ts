"use server";

import { z } from "zod";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type PasswordActionState = { error?: string; ok?: boolean } | null;

const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Enter your current password"),
    new_password: z
      .string()
      .min(6, "New password needs at least 6 characters"),
    confirm_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: "New passwords don't match",
    path: ["confirm_password"],
  });

export async function changeOwnPassword(
  _prev: PasswordActionState,
  formData: FormData
): Promise<PasswordActionState> {
  // Any signed-in, active user may change their own password.
  await requireProfile();

  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const { current_password, new_password } = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) {
    return { error: "Session expired. Please sign in again." };
  }

  if (current_password === new_password) {
    return { error: "New password must differ from the current one." };
  }

  // Validate the current password by attempting a sign-in with it. On success
  // this just refreshes the same user's session cookie; on failure the session
  // is left untouched. This is our only authorization check -  no email reset.
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: current_password,
  });
  if (verifyError) {
    return { error: "Current password is incorrect." };
  }

  // Update through the admin client so it works regardless of whether the
  // project has "secure password change" (email reauth) turned on -  these
  // accounts have no real inbox.
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(user.id, {
    password: new_password,
  });
  if (error) return { error: error.message };

  return { ok: true };
}
