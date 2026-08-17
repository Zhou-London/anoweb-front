/** Rows per page on every paginated list. Mirrors the backend default. */
export const PAGE_SIZE = 10;

type QueryValue = string | number | undefined | null;

/** Query string from the entries that carry a value — `0` counts as a value
 * (the forum's `project=0` filter means "general"), `undefined`/`null`/`""`
 * are dropped so default views keep clean URLs. */
export function buildQuery(params: Record<string, QueryValue>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    sp.set(key, String(value));
  }
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

/** ?page= as a 1-based page number; anything unusable reads as page 1. */
export function pageParam(raw?: string): number {
  const n = Number(raw);
  return Number.isInteger(n) && n > 0 ? n : 1;
}
