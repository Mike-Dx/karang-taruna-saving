const idr = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatMoney(value: number | string) {
  return idr.format(Number(value));
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    // saved_at is a date-only column; pin UTC so the stored calendar date
    // renders identically on server and client regardless of their timezones
    // (otherwise SSR/client disagree → React hydration mismatch).
    timeZone: "UTC",
  }).format(new Date(value));
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}
