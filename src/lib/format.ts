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
export function formatMonth(date: string, present = false): string {
  if (present || !date) return "Present";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(d);
}

export function formatCount(n: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

export function formatHours(seconds: number): string {
  return (seconds / 3600).toFixed(1);
}
