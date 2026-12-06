import type { CalendarRow } from "../db/queries/history.queries.js";

export type DayLevel = "none" | "empty" | "low" | "mid" | "full" | "gold";

export type CalendarDay = {
  date: string;
  promised: number;
  done: number;
  level: DayLevel;
};

const GOLD_AFTER = 3; // Streak

export function getDayLevel(row: CalendarRow, run: number): DayLevel {
  const { date, promised, done } = row;
  if (!row.has_data) return "none";
  if (done === 0) return "empty";
  if (done === promised && run >= GOLD_AFTER) return "gold";
  if (done === promised) return "full";
  if (done / promised < 0.5) return "low";
  else return "mid";
}

export function buildCalendar(
  rows: CalendarRow[],
  monthStart: string,
): { days: CalendarDay[]; perfectDays: number; bestStreak: number } {
  let days: CalendarDay[] = [];
  let run = 0;
  let monthRun = 0;
  let perfectDays = 0;
  let bestStreak = 0;

  for (const row of rows) {
    const isPerfect = row.has_data && row.done === row.promised;
    run = isPerfect ? run + 1 : 0;
    if (row.date < monthStart) continue;
    days.push({
      date: row.date,
      promised: row.promised,
      done: row.done,
      level: getDayLevel(row, run),
    });
    if (isPerfect) {
      perfectDays++;
    }
    monthRun = isPerfect ? monthRun + 1 : 0;
    bestStreak = Math.max(bestStreak, monthRun);
  }
  return { days, perfectDays, bestStreak };
}
