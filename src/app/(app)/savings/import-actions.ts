"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canManageSavings, type Via } from "@/lib/types";
import { parseCsv } from "@/lib/csv";

export type ImportRowError = { row: number; reason: string };
export type ImportState = {
  error?: string;
  imported?: number;
  skipped?: ImportRowError[];
  total?: number;
} | null;

/** Turn any Google Sheets URL into its CSV export endpoint. */
function toCsvUrl(raw: string): string | null {
  const url = raw.trim();

  // Already a published-to-web CSV link.
  if (url.includes("/pub") && url.includes("output=csv")) return url;

  const idMatch = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!idMatch) return null;
  const id = idMatch[1];

  const gidMatch = url.match(/[#&?]gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : "0";

  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
}

// Header aliases → canonical field. All compared lowercased/trimmed.
const HEADER_MAP: Record<string, "member" | "amount" | "date" | "via" | "note"> =
  {
    member: "member",
    username: "member",
    name: "member",
    nama: "member",
    amount: "amount",
    nominal: "amount",
    jumlah: "amount",
    date: "date",
    tanggal: "date",
    tgl: "date",
    via: "via",
    method: "via",
    metode: "via",
    note: "note",
    notes: "note",
    catatan: "note",
    keterangan: "note",
  };

const VIA_MAP: Record<string, Via> = {
  cash: "cash",
  tunai: "cash",
  transfer: "transfer",
  tf: "transfer",
  bank: "transfer",
  ewallet: "ewallet",
  "e-wallet": "ewallet",
  "e wallet": "ewallet",
  dompet: "ewallet",
  digital: "ewallet",
};

function parseAmount(raw: string): number | null {
  // IDR is used without decimals; strip currency text and thousands separators.
  const cleaned = raw.replace(/rp/gi, "").replace(/[.,\s]/g, "").trim();
  if (!/^\d+$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return n > 0 ? n : null;
}

function parseDate(raw: string): string | null {
  const s = raw.trim();
  // yyyy-mm-dd (already correct)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  // dd/mm/yyyy or dd-mm-yyyy
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) {
    const [, d, mo, y] = m;
    const dd = d.padStart(2, "0");
    const mm = mo.padStart(2, "0");
    if (Number(mm) > 12 || Number(dd) > 31) return null;
    return `${y}-${mm}-${dd}`;
  }
  return null;
}

export async function importFromSheet(
  _prev: ImportState,
  formData: FormData
): Promise<ImportState> {
  const profile = await requireProfile();
  if (!canManageSavings(profile.role)) {
    return { error: "Only admins can import deposits." };
  }

  const rawUrl = String(formData.get("url") ?? "");
  const csvUrl = toCsvUrl(rawUrl);
  if (!csvUrl) {
    return {
      error:
        "That doesn't look like a Google Sheets link. Paste the full URL from your browser's address bar.",
    };
  }

  // Fetch server-side (avoids browser CORS on Google's export endpoint).
  let text: string;
  try {
    const res = await fetch(csvUrl, { redirect: "follow" });
    text = await res.text();
    if (
      !res.ok ||
      text.trimStart().startsWith("<!DOCTYPE") ||
      text.trimStart().startsWith("<html")
    ) {
      return {
        error:
          "Couldn't read that sheet. Open it → Share → set 'Anyone with the link' to Viewer, then try again.",
      };
    }
  } catch {
    return { error: "Couldn't reach Google Sheets. Check the link and your connection." };
  }

  const grid = parseCsv(text);
  if (grid.length < 2) {
    return { error: "The sheet has no data rows below the header." };
  }

  // Map header columns to canonical fields.
  const header = grid[0].map((h) => h.trim().toLowerCase());
  const colIndex: Partial<Record<"member" | "amount" | "date" | "via" | "note", number>> =
    {};
  header.forEach((h, i) => {
    const field = HEADER_MAP[h];
    if (field && colIndex[field] === undefined) colIndex[field] = i;
  });

  const missing = (["member", "amount", "date", "via"] as const).filter(
    (f) => colIndex[f] === undefined
  );
  if (missing.length) {
    return {
      error: `Missing required column(s): ${missing.join(", ")}. Expected headers like: member, amount, date, via, note.`,
    };
  }

  // Build member lookup (username first, then full_name), case-insensitive.
  const supabase = await createClient();
  const { data: members } = await supabase
    .from("profiles")
    .select("id, username, full_name")
    .eq("is_active", true);

  const byKey = new Map<string, string>();
  (members ?? []).forEach((m) => {
    byKey.set(m.username.toLowerCase(), m.id);
    byKey.set(m.full_name.toLowerCase(), m.id);
  });

  const toInsert: {
    member_id: string;
    amount: number;
    saved_at: string;
    via: Via;
    note: string | null;
    created_by: string;
  }[] = [];
  const skipped: ImportRowError[] = [];

  for (let r = 1; r < grid.length; r++) {
    const cells = grid[r];
    const sheetRow = r + 1; // 1-based, matching what the user sees

    const memberRaw = (cells[colIndex.member!] ?? "").trim();
    const memberId = byKey.get(memberRaw.toLowerCase());
    if (!memberId) {
      skipped.push({ row: sheetRow, reason: `Unknown member "${memberRaw}"` });
      continue;
    }

    const amount = parseAmount(cells[colIndex.amount!] ?? "");
    if (amount === null) {
      skipped.push({ row: sheetRow, reason: "Invalid amount" });
      continue;
    }

    const saved_at = parseDate(cells[colIndex.date!] ?? "");
    if (!saved_at) {
      skipped.push({ row: sheetRow, reason: "Invalid date (use yyyy-mm-dd or dd/mm/yyyy)" });
      continue;
    }

    const viaRaw = (cells[colIndex.via!] ?? "").trim().toLowerCase();
    const via = VIA_MAP[viaRaw];
    if (!via) {
      skipped.push({ row: sheetRow, reason: `Unknown method "${viaRaw}"` });
      continue;
    }

    const note =
      colIndex.note !== undefined
        ? (cells[colIndex.note] ?? "").trim() || null
        : null;

    toInsert.push({ member_id: memberId, amount, saved_at, via, note, created_by: profile.id });
  }

  if (toInsert.length === 0) {
    return {
      error: "No valid rows to import.",
      total: grid.length - 1,
      skipped,
      imported: 0,
    };
  }

  const { error } = await supabase.from("savings").insert(toInsert);
  if (error) return { error: error.message };

  revalidatePath("/savings");
  revalidatePath("/dashboard");

  return { imported: toInsert.length, skipped, total: grid.length - 1 };
}
