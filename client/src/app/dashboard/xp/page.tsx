"use client";

import EmptyState from "@/components/ui/EmptyState";
import { streakWeek } from "@/lib/api/streak";
import { getXpLog } from "@/lib/api/xp";
import { cn } from "@/lib/utils";
import { WeekResponse } from "@/types/streak";
import { XpLogResponse } from "@/types/xp";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Flame,
  Flag,
  LucideIcon,
  Sparkles,
  SquareCheckBig,
  Tally5,
  Timer,
  TrendingDown,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";

const EVENT_CONFIG: Record<
  string,
  { icon: LucideIcon; label: string; iconClass: string; surfaceClass: string }
> = {
  daily_completion: {
    icon: CalendarDays,
    label: "Daily completion",
    iconClass: "text-violet-300",
    surfaceClass: "border-violet-400/20 bg-violet-400/10",
  },
  subject_completion: {
    icon: Trophy,
    label: "Subject completion",
    iconClass: "text-amber-300",
    surfaceClass: "border-amber-400/20 bg-amber-400/10",
  },
  decay: {
    icon: TrendingDown,
    label: "XP decay",
    iconClass: "text-rose-300",
    surfaceClass: "border-rose-400/20 bg-rose-400/10",
  },
  pomodoro_session: {
    icon: Timer,
    label: "Pomodoro session",
    iconClass: "text-blue-300",
    surfaceClass: "border-blue-400/20 bg-blue-400/10",
  },
  weekly_completion: {
    icon: CalendarRange,
    label: "Weekly completion",
    iconClass: "text-emerald-300",
    surfaceClass: "border-emerald-400/20 bg-emerald-400/10",
  },
  checklist_tick: {
    icon: SquareCheckBig,
    label: "Checklist item",
    iconClass: "text-pink-300",
    surfaceClass: "border-pink-400/20 bg-pink-400/10",
  },
  counter_tick: {
    icon: Tally5,
    label: "Counter progress",
    iconClass: "text-cyan-300",
    surfaceClass: "border-cyan-400/20 bg-cyan-400/10",
  },
  per_tick: {
    icon: Zap,
    label: "Progress reward",
    iconClass: "text-fuchsia-300",
    surfaceClass: "border-fuchsia-400/20 bg-fuchsia-400/10",
  },
};

const EVENTS_WITHOUT_MILESTONE = new Set([
  "subject_completion",
  "decay",
  "pomodoro_session",
  "weekly_completion",
]);

const WINDOW_SIZE = 5;

function getPageWindow(currentPage: number, totalPages: number) {
  const halfWindow = Math.floor(WINDOW_SIZE / 2);
  let start = Math.max(1, currentPage - halfWindow);
  const end = Math.min(totalPages, start + WINDOW_SIZE - 1);

  const pages: number[] = [];
  for (let page = start; page <= end; page++) {
    pages.push(page);
  }
  return pages;
}

export default function XpLogPage() {
  const [data, setData] = useState<XpLogResponse | null>(null);
  const [streakData, setStreakData] = useState<WeekResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setError("");
    setLoading(true);

    async function fetchData() {
      try {
        const result = await getXpLog(currentPage);
        const streak = await streakWeek();
        setData(result);
        setStreakData(streak);
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [currentPage]);

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-6 py-8">
        <div className="animate-pulse rounded-[30px] border border-white/[0.07] bg-white/2.5 p-9">
          <div className="h-3 w-24 rounded-full bg-white/10" />
          <div className="mt-5 h-14 w-2/5 rounded-xl bg-white/10" />
          <div className="mt-4 h-4 w-1/2 rounded-full bg-white/[0.07]" />
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-24 rounded-2xl bg-white/5]" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto grid min-h-[60vh] w-full max-w-7xl place-items-center px-6 py-8">
        <div className="max-w-md rounded-2xl border border-red-400/20 bg-red-400/[0.07] p-6 text-center">
          <p className="font-semibold text-red-300">XP activity could not be loaded</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
        </div>
      </main>
    );
  }

  if (!data) return null;

  const { events, totalPages, totalXp, totalXpToday, totalCount, limit } = data.log;
  const pageNumbers = getPageWindow(currentPage, totalPages);
  const firstEvent = totalCount === 0 ? 0 : (currentPage - 1) * limit + 1;
  const lastEvent = Math.min(currentPage * limit, totalCount);
  const streak = streakData?.streak ?? 0;

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] p-7 shadow-2xl shadow-black/20 sm:p-9">
        <div aria-hidden="true" className="absolute -right-24 -top-36 size-96 rounded-full bg-emerald-500/12 blur-3xl" />
        <div aria-hidden="true" className="absolute -left-24 bottom-0 size-72 rounded-full bg-violet-500/10 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_38%)]" />

        <div className="relative">
          <div className="mb-5 grid size-12 place-items-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
            <Zap className="size-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300/80">
            Progress ledger
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
            Every win leaves a trace.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
            A complete record of the focus sessions, milestones, and daily actions that are moving you forward.
          </p>

          <div className="mt-9 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Lifetime XP", value: totalXp, suffix: "XP", icon: Sparkles, color: "bg-violet-400/10 text-violet-300" },
              { label: "Earned today", value: totalXpToday, suffix: "XP", icon: Activity, color: "bg-emerald-400/10 text-emerald-300" },
              { label: "Current streak", value: streak, suffix: streak === 1 ? "day" : "days", icon: Flame, color: "bg-amber-400/10 text-amber-300" },
            ].map(({ label, value, suffix, icon: Icon, color }) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/15 p-4">
                <span className={cn("grid size-10 place-items-center rounded-xl", color)}>
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.13em] text-slate-600">{label}</p>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-white">
                    {value} <span className="text-sm font-normal text-slate-500">{suffix}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {events.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Zap}
            eyebrow="Your progress ledger"
            title="Your first XP is ready to be earned"
            description="Complete a milestone, finish a focus session, or check off meaningful work. Every win will appear here."
            actionLabel="Start with a subject"
            actionHref="/dashboard/subjects"
            footnote="Do the work. The points will follow."
            shade="emerald"
          />
        </div>
      ) : (
        <section className="mt-8 overflow-hidden rounded-[26px] border border-white/8 bg-[var(--th-card,#111118)]">
          <div className="flex flex-col gap-3 border-b border-white/[0.07] px-6 py-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Activity className="size-4 text-emerald-300" />
                <h2 className="text-xl font-semibold text-white">Activity ledger</h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">Your latest XP changes, newest first.</p>
            </div>
            <span className="text-xs text-slate-600">{totalCount.toLocaleString()} events recorded</span>
          </div>

          <div className="hidden grid-cols-[1.4fr_1fr_140px_160px] gap-4 border-b border-white/6 bg-white/2 px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-slate-600 lg:grid">
            <span>Source</span>
            <span>Milestone</span>
            <span>Amount</span>
            <span>Date</span>
          </div>

          <div className="divide-y divide-white/6">
            {events.map((event, index) => {
              const config = EVENT_CONFIG[event.type] ?? EVENT_CONFIG.per_tick;
              const Icon = config.icon;
              const hasNoMilestone = EVENTS_WITHOUT_MILESTONE.has(event.type);
              const milestoneLabel = hasNoMilestone
                ? "Not applicable"
                : event.milestone_title ?? "Milestone unavailable";
              const isPositive = event.amount > 0;

              return (
                <motion.div
                  key={event.id}
                  className="grid gap-4 px-6 py-5 transition-colors hover:bg-white/2.5 lg:grid-cols-[1.4fr_1fr_140px_160px] lg:items-center"
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.035, ease: "easeOut" }}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border", config.surfaceClass)}>
                      <Icon className={cn("size-4", config.iconClass)} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-200">{config.label}</p>
                      <p className="mt-0.5 text-xs text-slate-600">XP event #{event.id}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Flag className="size-3.5 shrink-0 text-slate-600 lg:hidden" />
                    <span className="truncate">{milestoneLabel}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "inline-flex items-center rounded-lg border px-2.5 py-1.5 text-sm font-semibold tabular-nums",
                      isPositive
                        ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                        : "border-rose-400/20 bg-rose-400/10 text-rose-300",
                    )}>
                      {isPositive ? `+${event.amount}` : event.amount} XP
                    </span>
                    {event.multiplier_applied && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/10 px-2 py-1.5 text-xs font-semibold text-amber-300">
                        <Flame className="size-3" /> 2×
                      </span>
                    )}
                  </div>

                  <time className="text-sm text-slate-500" dateTime={event.created_at}>
                    {new Date(event.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </time>
                </motion.div>
              );
            })}
          </div>

          <footer className="flex flex-col gap-4 border-t border-white/[0.07] bg-white/2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              Showing <span className="font-medium text-slate-300">{firstEvent}–{lastEvent}</span> of {totalCount.toLocaleString()} events
            </p>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous page"
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                  className="grid size-9 cursor-pointer place-items-center rounded-lg border border-white/8] text-slate-400 transition hover:bg-white/6 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft className="size-4" />
                </button>

                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      "grid size-9 cursor-pointer place-items-center rounded-lg border text-sm font-medium transition",
                      page === currentPage
                        ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                        : "border-white/8 text-slate-500 hover:bg-white/6 hover:text-white",
                    )}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  aria-label="Next page"
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage >= totalPages}
                  className="grid size-9 cursor-pointer place-items-center rounded-lg border border-white/8 text-slate-400 transition hover:bg-white/6 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </footer>
        </section>
      )}
    </main>
  );
}
