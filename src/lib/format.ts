const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  if (Number.isNaN(d.getTime())) return "";
  return dateFmt.format(d);
}

/** "2023-04" or "2023-04-01" → "Apr 2023"; empty → "Present". */
export function formatMonth(date: string | null, present = false): string {
  if (present || !date) return "Present";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(d);
}

const DAY_MS = 86_400_000;
const FRESH_DAYS = 3;

/** Whether an item deserves a "New" pill: it changed inside the freshness
 * window *and* after the visitor's watermark (see getSeenAt). Keyed on
 * updated_at, so an edit to an old thread or project counts as news too.
 * `seenAt` is unix seconds. */
export function isFresh(
  updatedAt: string,
  seenAt: number,
  days = FRESH_DAYS,
): boolean {
  const t = new Date(updatedAt).getTime();
  if (Number.isNaN(t)) return false;
  if (Date.now() - t > days * DAY_MS) return false;
  return Math.floor(t / 1000) > seenAt;
}

const IMAGE_MD = /!\[[^\]]*\]\(\s*(\S+?)\s*(?:"[^"]*")?\)/;

/** URL of the first markdown image in the text, if any. */
export function firstImageUrl(md: string): string | null {
  return md.match(IMAGE_MD)?.[1] ?? null;
}

/** One-line plain-text preview: images and markdown punctuation removed. */
export function markdownSnippet(md: string, max = 140): string {
  return md
    .replace(new RegExp(IMAGE_MD.source, "g"), " ")
    .replace(/[#*_>`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

export function formatHours(seconds: number): string {
  return (seconds / 3600).toFixed(1);
}
