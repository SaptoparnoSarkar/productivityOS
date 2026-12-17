import { PomodoroSessionWire, Verdict } from "@/types/pomodoro";
import TimerRingHalf from "./TimerRingHalf";
import { formatMMSS } from "@/lib/pomodoro/pomodoro";
import { Subject } from "@/types/subject";
import { SubjectPicker } from "./SubjectPicker";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { ArrowRight, BookOpen, CirclePause, CirclePlay, Flag, ShieldCheck, Sparkles, Square } from "lucide-react";

type PomodoroTimerCardProps = {
  subjects: Subject[];
  selectedSubjectId: number | null;
  session: PomodoroSessionWire | null;
  verdict: Verdict | null;
  remainingTime: number;
  canPause: boolean;
  pausedBudget: number;
  pausedDurationRemaining: number;
  onSubjectChange: (id: number) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onAbandon: () => void;
  onComplete: () => void;
  pauseBudgetPreview: number;
  isMutating: boolean;
};

const MAX_PAUSES = 2;

export function PomodoroTimerCard({
  pauseBudgetPreview,
  subjects,
  selectedSubjectId,
  session,
  verdict,
  remainingTime,
  canPause,
  pausedDurationRemaining,
  onSubjectChange,
  onStart,
  onPause,
  onResume,
  onAbandon,
  onComplete,
  isMutating
}: PomodoroTimerCardProps) {

  const used = session?.pause_count ?? 0;
  const displayedSubjectId = session?.subject_id ?? selectedSubjectId;
  const canManuallyComplete = verdict === "completable";
  const isPaused = session?.status === "paused";
  const statusCopy = session
    ? isPaused
      ? "Session paused"
      : canManuallyComplete
        ? "Focus block complete"
        : "Deep work in progress"
    : "Ready when you are";


  return (
    <section className="relative flex min-h-[520px] flex-col overflow-hidden  border border-white/8 rounded-[30px] bg-[var(--th-card,#101018)]/95 p-5 shadow-2xl shadow-black/20 sm:p-8">
      <div className="pointer-events-none absolute inset-x-16 top-0 h-40 rounded-full bg-emerald-400/6 blur-3xl" />
      <div className="relative flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
            <span className={cn("size-2 rounded-full bg-emerald-300", session?.status === "active" && "animate-pulse")} />
            {statusCopy}
          </div>
          <p className="mt-2 text-sm text-slate-500">
            {session ? "Stay with the work in front of you." : "Set your focus target and begin."}
          </p>
        </div>
        <span className="hidden items-center gap-2 border border-white/8 rounded-full bg-white/3 px-3 py-1.5 text-xs text-slate-400 sm:flex">
          <ShieldCheck className="size-3.5 text-violet-300" />
          Protected focus
        </span>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center py-5">
        <TimerRingHalf
          remaining={remainingTime}
          total={session?.planned_seconds || 0}
          label={formatMMSS(remainingTime)}
          verdict={verdict}
        />

        {subjects.length === 0 ? (
          <div className="-mt-2 flex max-w-md flex-col items-center text-center">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-violet-300">
              <BookOpen className="size-4" />
              One quick setup step
            </div>
            <h2 className="text-xl font-semibold text-white">Choose what this focus time is for</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Create a subject first, then return here to start your first focused session.
            </p>
            <Link
              href="/dashboard/subjects/new"
              className="group mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-400"
            >
              Create a subject
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        )
          : <div className="w-full max-w-xl">
            <div className="mx-auto flex max-w-md flex-col items-center gap-2">
              <label className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                Focus subject
              </label>
              <SubjectPicker subjects={subjects} value={displayedSubjectId} onChange={onSubjectChange} disabled={session !== null || isMutating || subjects.length === 0} />
            </div>

            {/* <MilestonePicker /> */}

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {session === null && (
                <button
                  type="button"
                  onClick={onStart}
                  disabled={selectedSubjectId === null || isMutating}
                  className="inline-flex min-w-40 items-center justify-center gap-2 rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/40 transition hover:-translate-y-0.5 hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CirclePlay className="size-4" />
                  {isMutating ? "Starting..." : "Start Focus"}
                </button>
              )}

              {session?.status === "active" && verdict === "running" && (
                <button
                  className="inline-flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-950 themed:hover:text-white transition hover:-translate-y-0.5 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={onPause}
                  disabled={isMutating || !canPause}
                >
                  <CirclePause className="size-4" />
                  Pause focus
                </button>
              )}

              {session?.status === "paused" && (
                <button
                  className="inline-flex min-w-36 cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 themed:hover:text-white transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                  onClick={onResume}
                  disabled={isMutating}
                >
                  <CirclePlay className="size-4" />
                  Resume
                </button>
              )}

              {canManuallyComplete && (
                <button
                  type="button"
                  onClick={onComplete}
                  disabled={isMutating || verdict !== "completable"}
                  className="inline-flex min-w-36 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-950 themed:hover:text-white transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Flag className="size-4" />
                  {isMutating ? "Completing..." : "Complete"}
                </button>
              )}



              <button
                className={cn("inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/8 px-5 py-3 text-sm font-medium text-slate-400 transition hover:border-rose-400/20 hover:bg-rose-400/[0.07] hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40",
                  verdict === "abandoned" && "bg-rose-500/10 text-rose-300")}
                onClick={onAbandon}
                disabled={isMutating || verdict === "abandoned" || session === null}
              >
                <Square className="size-3.5" />
                {verdict === "abandoned" ? "Abandoned" : "End session"}
              </button>

            </div>
          </div>}
      </div>

      <div className="relative flex flex-col gap-3 rounded-2xl border border-white/6 bg-black/20 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span className="flex items-center gap-2">
          <Sparkles className="size-3.5 text-violet-300" />
          Pauses remaining <strong className="font-semibold text-slate-300">{MAX_PAUSES - used}/{MAX_PAUSES}</strong>
        </span>
        <span
          className={
            session?.status === "paused" &&
              pausedDurationRemaining <= 30
              ? "text-red-400"
              : "text-slate-500"
          }
        >
          Pause budget{" "}
          {session?.status === "paused" || session?.status === "active"
            ? formatMMSS(pausedDurationRemaining)
            : formatMMSS(pauseBudgetPreview)}
        </span>
      </div>
    </section>
  );
}
