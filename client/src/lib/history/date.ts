import { format, getDay, parseISO } from "date-fns";

// INTENT: all date maths for History.
// Day = "yyyy-MM-dd", month = "yyyy-MM"

// Default to UTC midnight to avoid timezone surprises
export function todayKey(now: Date = new Date()): string {
  return format(now, "yyyy-MM-dd");
}

export function shiftMonth(month: string, delta: number): string {
  const date = new Date(month + "-01");
  date.setMonth(date.getMonth() + delta);
  return format(date, "yyyy-MM");
}

// To start in the right column for the calendar
export function leadingBlanks(month: string): number {
  const firstDay = parseISO(`${month}-01`);
  return (getDay(firstDay) + 6) % 7;
}

// // To stop users clicking days that haven't happened yet.
// export function isFutureDay(date: string, today: string): boolean {
//     return date > today;
// }

export function monthLabel(month: string): string {
  return format(parseISO(`${month}-01`), "MMMM yyyy");
}
