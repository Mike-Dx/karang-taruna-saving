/** "Siti Rahma" -> "siti.rahma" (matches /^[a-z0-9_.]+$/). */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ".")
    .replace(/[^a-z0-9_.]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\.+|\.+$/g, "");
}

/** Append a number until the slug is not in `taken`. */
export function uniqueSlug(slug: string, taken: Set<string>): string {
  if (!slug || !taken.has(slug)) return slug;
  let i = 2;
  while (taken.has(`${slug}${i}`)) i++;
  return `${slug}${i}`;
}

/** 6-digit numeric password, zero-padded. */
export function randomPassword(): string {
  const [n] = crypto.getRandomValues(new Uint32Array(1));
  return String(n % 1_000_000).padStart(6, "0");
}
