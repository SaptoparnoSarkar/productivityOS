import { addMonths, format, getDay, parseISO } from "date-fns";

export function todayKey(now: Date = new Date()): string {
  return format(now, "yyyy-MM-dd");
}

export function shiftMonth(month: string, delta: number): string {
  const date = parseISO(month + "-01");
  const next = addMonths(date, delta); //hands roll-over
  return format(next, "yyyy-MM");
}

// Which week column does the 1st of the month go in
export function leadingBlanks(month: string): number {
  const firstDay = parseISO(`${month}-01`);
  return (getDay(firstDay) + 6) % 7;
}

// To stop users clicking days that haven't happened yet.
export function isFutureDay(date: string, today: string): boolean {
  return date > today;
}

// returns eg: December 2026
export function monthLabel(month: string): string {
  return format(parseISO(`${month}-01`), "MMMM yyyy");
}
