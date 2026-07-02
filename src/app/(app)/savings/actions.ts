"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canManageSavings } from "@/lib/types";

const savingSchema = z.object({
  member_id: z.string().uuid("Pick a member"),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  saved_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date"),
  via: z.enum(["cash", "transfer", "ewallet"]),
  note: z
    .string()
    .trim()
    .max(500)
    .transform((v) => (v === "" ? null : v))
    .nullable(),
});

export type SavingActionState = { error?: string } | null;

export async function createSaving(
  _prev: SavingActionState,
  formData: FormData
): Promise<SavingActionState> {
  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) {
    return { error: "Only admins can record deposits." };
  }

  const parsed = savingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("savings")
    .insert({ ...parsed.data, created_by: profile.id });

  if (error) return { error: error.message };

  revalidatePath("/savings");
  revalidatePath("/dashboard");
  redirect("/savings");
}

export async function updateSaving(
  id: string,
  _prev: SavingActionState,
  formData: FormData
): Promise<SavingActionState> {
  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) {
    return { error: "Only admins can edit deposits." };
  }

  const parsed = savingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: parsed.error.errors[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("savings")
    .update(parsed.data)
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/savings");
  revalidatePath("/dashboard");
  redirect("/savings");
}

export async function deleteSaving(id: string): Promise<{ error?: string }> {
  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) {
    return { error: "Only admins can delete deposits." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("savings").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/savings");
  revalidatePath("/dashboard");
  return {};
}
