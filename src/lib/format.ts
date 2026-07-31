import { format, parseISO } from "date-fns";

/** "2026-08-03" -> "Mon, 3 Aug 2026". */
export function formatDateLong(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "EEE, d MMM yyyy");
  } catch {
    return dateStr;
  }
}

/** "2026-08-03" -> "Mon 3 Aug". */
export function formatDateShort(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "EEE d MMM");
  } catch {
    return dateStr;
  }
}

/** Local date -> "YYYY-MM-DD" (no timezone drift). */
export function toDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function isPast(dateStr: string, time: string): boolean {
  try {
    const dt = parseISO(`${dateStr}T${time.slice(0, 5)}:00`);
    return dt.getTime() < Date.now();
  } catch {
    return false;
  }
}
