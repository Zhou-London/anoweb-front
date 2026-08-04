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

/** The most recently created item, if it was created within `days` days. */
export function newestWithin<T extends { created_at: string }>(
  items: T[],
  days = 3,
): T | null {
  let newest: T | null = null;
  for (const item of items) {
    if (!newest || new Date(item.created_at) > new Date(newest.created_at)) {
      newest = item;
    }
  }
  if (!newest) return null;
  const age = Date.now() - new Date(newest.created_at).getTime();
  return age <= days * DAY_MS ? newest : null;
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

export function formatHours(seconds: number): string {
  return (seconds / 3600).toFixed(1);
}
