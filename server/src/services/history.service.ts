import {
  dbGetCalendarDays,
  dbGetDayDailies,
  dbGetDaySubjects,
  dbGetRangeTotals,
} from "../db/queries/history.queries.js";
import { buildCalendar } from "../utils/history.utils.js";

export async function getDayHistory(userId: number, date: string) {
  const [totals, dailies, subjects] = await Promise.all([
    dbGetRangeTotals(userId, date, date),
    dbGetDayDailies(userId, date),
    dbGetDaySubjects(userId, date),
  ]);
  return {
    date,
    totals: {
      xp: totals.total_xp,
      seconds: totals.total_seconds,
      sessions: totals.total_sessions,
    },
    dailies: dailies.map((d) => ({
      milestoneId: d.milestone_id,
      title: d.milestone_title,
      subjectTitle: d.subject_title,
      progress: d.progress,
      minimum: d.minimum,
      unit: d.unit,
      promised: d.promised,
      done: d.minimum !== null && d.progress >= d.minimum,
    })),
    subjects: subjects.map((s) => ({
      subjectId: s.subject_id,
      title: s.title,
      seconds: s.seconds,
      completed: s.completed_today,
    })),
  };
}

export async function getCalendarHistory(userId: number, month: string) {
  const monthStart = `${month + "-01"}`;
  const year = Number(month.slice(0, 4));
  const monthNumber = Number(month.slice(5, 7));
  const monthEnd = new Date(Date.UTC(year, monthNumber, 0))
    .toISOString()
    .slice(0, 10);

  const [days, range] = await Promise.all([
    dbGetCalendarDays(userId, monthStart),
    dbGetRangeTotals(userId, monthStart, monthEnd),
  ]);
  const calendar = buildCalendar(days, monthStart);
  return {
    month: month,
    days: calendar.days,
    summary: {
      xp: range.total_xp,
      seconds: range.total_seconds,
      sessions: range.total_sessions,
      perfectDays: calendar.perfectDays,
      bestStreak: calendar.bestStreak,
    },
  };
}
