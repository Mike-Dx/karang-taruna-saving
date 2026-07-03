export type Role = "superadmin" | "admin" | "member";
export type Via = "cash" | "transfer" | "ewallet";

export interface Profile {
  id: string;
  full_name: string;
  username: string;
  role: Role;
  is_active: boolean;
  created_at: string;
}

export interface Saving {
  id: string;
  member_id: string;
  amount: number;
  saved_at: string; // yyyy-mm-dd
  via: Via;
  note: string | null;
  created_by: string;
  created_at: string;
}

export interface SavingRow extends Saving {
  member: Pick<Profile, "id" | "full_name"> | null;
}

export interface MemberTotal {
  member_id: string;
  full_name: string;
  is_active: boolean;
  entry_count: number;
  total_amount: number;
  last_saved_at: string | null;
}

export const VIA_LABELS: Record<Via, string> = {
  cash: "Cash",
  transfer: "Transfer",
  ewallet: "E-wallet",
};

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: "Superadmin",
  admin: "Admin",
  member: "Member",
};

export const canManageSavings = (role: Role) =>
  role === "admin" || role === "superadmin";
export const canManageUsers = (role: Role) => role === "superadmin";
