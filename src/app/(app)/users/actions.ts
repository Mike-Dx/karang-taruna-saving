"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireProfile } from "@/lib/auth";
import { canManageUsers } from "@/lib/types";
import { createAdminClient } from "@/lib/supabase/admin";

export type UserActionState = {
  error?: string;
  ok?: boolean;
  credentials?: { username: string; password: string };
} | null;

async function requireSuperadmin() {
  const profile = await requireProfile();
  if (!canManageUsers(profile.role)) {
    throw new Error("Only the superadmin can manage users.");
  }
  return profile;
}

const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username needs at least 3 characters")
  .regex(
    /^[a-z0-9_.]+$/,
    "Use lowercase letters, numbers, underscore, or dot only"
  );

const createUserSchema = z.object({
  full_name: z.string().trim().min(2, "Name is too short"),
  username: usernameField,
  // Email is optional. Members sign in by username and never receive mail,
  // but Supabase Auth requires a unique identifier -  so when this is left
  // blank we synthesize `username@noemail.invalid` below.
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => v === "" || z.string().email().safeParse(v).success, {
      message: "Enter a valid email or leave it blank",
    }),
  password: z.string().min(6, "Password needs at least 6 characters"),
  role: z.enum(["superadmin", "admin", "member"]),
});

export async function createUser(
  _prev: UserActionState,
  formData: FormData
): Promise<UserActionState> {
  try {
    await requireSuperadmin();
  } catch (e) {
    return { error: (e as Error).message };
  }

  const parsed = createUserSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  // username is already validated to /^[a-z0-9_.]+$/, so it's a safe local part.
  const email =
    parsed.data.email || `${parsed.data.username}@noemail.invalid`;

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password: parsed.data.password,
    email_confirm: true,
    user_metadata: {
      full_name: parsed.data.full_name,
      username: parsed.data.username,
    },
  });
  if (error) return { error: error.message };

  // The signup trigger created the profile as 'member' -  set requested
  // role, name, and username.
  const { error: profileError } = await admin
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      username: parsed.data.username,
      role: parsed.data.role,
    })
    .eq("id", data.user.id);
  if (profileError) {
    if (profileError.code === "23505") {
      return { error: "That username is already taken." };
    }
    return { error: profileError.message };
  }

  revalidatePath("/users");
  return {
    ok: true,
    credentials: {
      username: parsed.data.username,
      password: parsed.data.password,
    },
  };
}

const updateUserSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string().trim().min(2, "Name is too short"),
  username: usernameField,
  role: z.enum(["superadmin", "admin", "member"]),
  is_active: z.coerce.boolean(),
  password: z
    .string()
    .transform((v) => v.trim())
    .refine((v) => v === "" || v.length >= 6, {
      message: "New password needs at least 6 characters",
    }),
});

export async function updateUser(
  _prev: UserActionState,
  formData: FormData
): Promise<UserActionState> {
  let me;
  try {
    me = await requireSuperadmin();
  } catch (e) {
    return { error: (e as Error).message };
  }

  const parsed = updateUserSchema.safeParse({
    ...Object.fromEntries(formData),
    is_active: formData.get("is_active") === "on",
  });
  if (!parsed.success) return { error: parsed.error.errors[0].message };

  const { id, full_name, username, role, is_active, password } = parsed.data;

  if (id === me.id && (role !== "superadmin" || !is_active)) {
    return { error: "You can't demote or deactivate your own account." };
  }

  const admin = createAdminClient();

  const { error: profileError } = await admin
    .from("profiles")
    .update({ full_name, username, role, is_active })
    .eq("id", id);
  if (profileError) {
    if (profileError.code === "23505") {
      return { error: "That username is already taken." };
    }
    return { error: profileError.message };
  }

  if (password) {
    const { error: pwError } = await admin.auth.admin.updateUserById(id, {
      password,
    });
    if (pwError) return { error: pwError.message };
  }

  revalidatePath("/users");
  return { ok: true };
}

export async function deleteUser(id: string): Promise<{ error?: string }> {
  let me;
  try {
    me = await requireSuperadmin();
  } catch (e) {
    return { error: (e as Error).message };
  }

  if (id === me.id) return { error: "You can't delete your own account." };

  const admin = createAdminClient();

  // Refuse if the member still has deposits -  deactivate instead, so history stays intact.
  const { count } = await admin
    .from("savings")
    .select("id", { count: "exact", head: true })
    .eq("member_id", id);

  if (count && count > 0) {
    return {
      error: `This member has ${count} recorded deposits. Deactivate them instead of deleting, so the ledger history stays intact.`,
    };
  }

  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { error: error.message };

  revalidatePath("/users");
  return {};
}
