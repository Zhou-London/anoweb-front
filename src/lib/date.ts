import { parseDate, type CalendarDate } from "@internationalized/date";

/** "2023-04-01T00:00:00Z" or "2023-04-01" → CalendarDate; empty/invalid → null. */
export function toCalendarDate(value: string | null | undefined): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value.slice(0, 10));
  } catch {
    return null;
  }
}

/** CalendarDate → "YYYY-MM-DD" as the backend stores it; null → "". */
export function fromCalendarDate(value: CalendarDate | null): string {
  return value ? value.toString() : "";
}
