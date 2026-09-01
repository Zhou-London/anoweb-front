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
const IMAGE_HTML = /<img[^>]*\ssrc=["']([^"']+)["']/i;

/** URL of the first image in the body, markdown or HTML syntax by format. */
export function firstImageUrl(content: string, format?: string): string | null {
  const re = format === "html" ? IMAGE_HTML : IMAGE_MD;
  return content.match(re)?.[1] ?? null;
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

/** One-line plain-text preview of a body in either format. HTML bodies are
 * raw uploaded documents, so drop style/script/head blocks (their text is
 * code, not prose) before stripping tags. */
export function contentSnippet(
  content: string,
  format?: string,
  max = 140,
): string {
  if (format === "html") {
    return content
      .replace(/<(style|script|head)[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, max);
  }
  return markdownSnippet(content, max);
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

export function formatHours(seconds: number): string {
  return (seconds / 3600).toFixed(1);
}
