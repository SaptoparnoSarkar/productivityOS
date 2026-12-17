"use client";

import { PomodoroSessionWire, PomodoroSummary, PresetSeconds, Verdict } from "@/types/pomodoro";
import { useEffect, useRef, useState } from "react";
import { WeekResponse } from "@/types/streak";
import { streakWeek } from "@/lib/api/streak";
import PomodoroSidePanel from "./PomodoroSidePanel";
import { PomodoroTimerCard } from "./PomodoroTimerCard";
import { Subject } from "@/types/subject";
import { listSubjects } from "@/lib/api/subjects";
import { abandonSession, completeSession, fetchActiveSession, fetchPomodoroSummary, pauseSession, resumeSession, startSession } from "@/lib/api/pomodoro";
import { toast } from "sonner";
import { calculatePauseBudget, formatFocusTime, secondsRemaining } from "@/lib/pomodoro/pomodoro";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Flame,
  History,
  Sparkles,
  TimerReset,
} from "lucide-react";

export default function NewPomodoroHero() {
  const reduceMotion = useReducedMotion();

  const [streakData, setStreakData] = useState<WeekResponse | null>(null);
  const [session, setSession] = useState<PomodoroSessionWire | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | null>(null,);
  const [summary, setSummary] = useState<PomodoroSummary | null>(null);


  const [, setTick] = useState(0);

  const [canPause, setCanPause] = useState(false);
  const [pausedBudget, setPausedBudget] = useState(0);
  const [pauseExpiryHandled, setPauseExpiryHandled] = useState(false);

  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState<string>("");
  const [loadingSession, setLoadingSession] = useState(true);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStreak, setLoadingStreak] = useState(true);
  const [loadingSummary, setLoadingSummary] = useState(true);

  const DEFAULT_PRESET: PresetSeconds = 1800;
  const [selectedPreset, setSelectedPreset] = useState<PresetSeconds>(DEFAULT_PRESET);
  const displayedPreset = session ? session.planned_seconds : selectedPreset;
  const displayedPausedBudget = calculatePauseBudget(displayedPreset);

  //Streak Fetch
  useEffect(() => {
    async function fetchStreak() {
      try {
        const data = await streakWeek();
        setStreakData(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "An error occured. Please try again.",
        );
      } finally {
        setLoadingStreak(false);
      }
    }
    fetchStreak();
  }, []);

  // Summary Fetch
  async function loadSummary() {
    try {
      const data = await fetchPomodoroSummary();
      setSummary(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "An error occured. Please try again.",
      );
    } finally {
      setLoadingSummary(false);
    }
  }
  useEffect(() => { void loadSummary(); }, []);


  //Subject Fetch
  useEffect(() => {
    async function fetchSubjects() {
      setLoadingSubjects(true);
      try {
        const data = await listSubjects();
        setSubjects(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "An error occured. Please try again.",
        );
      } finally {
        setLoadingSubjects(false);
      }
    }
    fetchSubjects();
  }, []);



  //Active - Session Fetch
  useEffect(() => {
    async function loadSession() {
      try {
        await refresh(true);
      } finally {
        setLoadingSession(false);
      }
    }
    loadSession();
  }, []);


  //Refresh (Sync Data)
  async function refresh(isInitialLoad = false) {
    setError("");
    try {
      const data = await fetchActiveSession();

      setSession(data.session);
      setVerdict(data.verdict);
      setCanPause(data.can_pause ?? false);
      setPausedBudget(data.remainingBudget ?? 0);
    } catch (error) {
      const errMessage =
        error instanceof Error ? error.message : "Failed to refresh session.";

      if (isInitialLoad) {
        setError(errMessage);
      } else {
        toast.error(errMessage);
      }
      throw error;
    }
  }

  async function start(preset: PresetSeconds) {
    if (selectedSubjectId === null) {
      toast.error("Please select a subject");
      return;
    }
    try {
      await startSession({
        subject_id: selectedSubjectId,
        milestone_id: null,
        planned_seconds: preset,
      });
      await refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to start session");
      }
    }
  }

  async function pause() {
    try {
      await pauseSession();
      await refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to pause session");
      }
    }
  }

  async function resume() {
    try {
      await resumeSession();
      await refresh();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to resume session");
      }
    }
  }

  async function abandon() {
    try {
      await abandonSession();
      await refresh()
      await loadSummary()
      toast.success("Session abandoned!");
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to abandon session");
      }
    }
  }

  // Completing Lock
  const hasReachedEnd = session !== null && Date.now() >= Date.parse(session.ends_at)
  const completingRef = useRef(false);

  useEffect(() => {
    if (session?.status !== "active" || !hasReachedEnd) return;

    void complete();
  }, [session?.status, hasReachedEnd])

  // Completing Lock Reset
  useEffect(() => {
    if (session === null) {
      completingRef.current = false
    }
  }, [session]);

  async function complete(): Promise<boolean> {
    if (isMutating || completingRef.current) return false;

    completingRef.current = true;
    setIsMutating(true);

    try {
      const result = await completeSession();
      toast.success(`Focus complete. + ${result.xp} XP`)
      await loadSummary();
      await refresh();
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to complete session."
      )
      completingRef.current = false;
      return false;
    } finally {
      setIsMutating(false);
    }
  }

  // Ticker
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);


  const now = session?.status === "paused" && session.paused_at ? Date.parse(session.paused_at) : Date.now();
  const remainingTime = session ? secondsRemaining(session.ends_at, now) : selectedPreset;
  const pausedDurationRemaining = session?.status === "paused" && session.paused_at ? Math.max(0, pausedBudget - Math.floor((Date.now() - Date.parse(session.paused_at)) / 1000)) : pausedBudget;

  useEffect(() => {
    if (session?.status !== "paused") {
      setPauseExpiryHandled(false);
      return;
    }

    if (pauseExpiryHandled || pausedDurationRemaining > 0) return;

    setPauseExpiryHandled(true);
    refresh().catch(() => {
      setPauseExpiryHandled(false);
    })
  }, [session?.status, pausedDurationRemaining, pauseExpiryHandled])

  const initialLoading = loadingSession || loadingSubjects || loadingStreak || loadingSummary;
  const focusSubjects = subjects.filter(
    (subject) => subject.status === "pending" && subject.has_pomodoro,
  );
  const todaySeconds = summary?.todayTotalHours.total_seconds ?? 0;
  const totalSeconds =
    summary?.subjectHours?.reduce((acc, hour) => acc + hour.total_seconds, 0) ?? 0;
  const completedRecents =
    summary?.recents.filter((recent) => recent.status === "completed").length ?? 0;

  const METRIC_CARD =
    [{
      label: "Focused today",
      value: formatFocusTime(todaySeconds),
      detail: `${summary?.todayTotalHours.total_sessions ?? 0} sessions logged`,
      icon: Clock3,
      color: "text-emerald-300 bg-emerald-400/10",
    },
    {
      label: "All-time focus",
      value: formatFocusTime(totalSeconds),
      detail: "Across every subject",
      icon: TimerReset,
      color: "text-violet-300 bg-violet-400/10",
    },
    {
      label: "Recent completions",
      value: `${completedRecents}/${summary?.recents.length ?? 0}`,
      detail: "Last recorded sessions",
      icon: CheckCircle2,
      color: "text-blue-300 bg-blue-400/10",
    },
    ]

  if (initialLoading) {
    return (
      <main className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-6 sm:px-6 lg:px-10">
        <div className="animate-pulse space-y-6">
          <div className="h-52 rounded-[30px] border border-white/7 bg-white/2.5" />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.75fr)]">
            <div className="h-[520px] rounded-[30px] border border-white/7 bg-white/2.5" />
            <div className="h-[520px] rounded-[30px] border border-white/7 bg-white/2.5" />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto w-full max-w-[1500px] px-4 pb-12 pt-6 sm:px-6 lg:px-10">
        <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.07] p-5 text-sm text-red-300">
          {error}
        </div>
      </main>
    );
  }


  return (
    <main className="relative isolate mx-auto w-full max-w-[1500px] overflow-hidden px-4 pb-12 pt-6 sm:px-6 lg:px-10">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 top-8 -z-10 size-[430px] rounded-full bg-violet-500/9 blur-[210px]"
        animate={reduceMotion ? undefined : { x: [0, -24, 0], y: [0, 18, 0] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-[470px] -z-10 size-[360px] rounded-full bg-emerald-400/[0.07] blur-[210px]"
        animate={reduceMotion ? undefined : { x: [0, 28, 0], y: [0, -18, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      <header className="relative overflow-hidden rounded-[30px] border border-white/8 bg-[var(--th-card,#101019)]/90 px-6 py-7 shadow-2xl shadow-black/20 sm:px-8 lg:px-10 lg:py-9">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_0%,rgba(139,92,246,0.18),transparent_38%)]" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/8 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
              <Sparkles className="size-3.5" />
              Focus studio
            </div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Make this block count.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              Pick one meaningful task, protect the time, and let focused minutes
              compound into visible progress.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div className="min-w-36 rounded-2xl border border-white/8 bg-black/20 px-4 py-3.5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-slate-500">
                <Flame className="size-3.5 text-amber-300" />
                Streak
              </div>
              <p className="mt-2 text-xl font-semibold text-white">
                {streakData?.streak ?? 0} {streakData?.streak === 1 ? "day" : "days"}
              </p>
            </div>
            <div className="min-w-36 rounded-2xl border border-white/8 bg-black/20 px-4 py-3.5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-slate-500">
                <Activity className="size-3.5 text-emerald-300" />
                Today
              </div>
              <p className="mt-2 text-xl font-semibold text-white">
                {formatFocusTime(todaySeconds)}
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.75fr)]">
        <div>
          <PomodoroTimerCard
            pauseBudgetPreview={displayedPausedBudget}
            subjects={focusSubjects}
            selectedSubjectId={selectedSubjectId}
            session={session}
            verdict={verdict}
            remainingTime={remainingTime}
            canPause={canPause}
            pausedBudget={pausedBudget}
            pausedDurationRemaining={pausedDurationRemaining}
            onSubjectChange={(id) => setSelectedSubjectId(id)}
            onStart={() => start(selectedPreset)}
            onPause={pause}
            onResume={resume}
            onComplete={complete}
            onAbandon={abandon}
            isMutating={isMutating}
          />
        </div>
        <aside>
          <PomodoroSidePanel
            setSelectedPreset={setSelectedPreset}
            displayedPreset={displayedPreset}
            session={session}
          />
        </aside>
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.82fr_1.18fr]">
        <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
          {METRIC_CARD.map((metric) => {
            const Icon = metric.icon;
            return (
              <div key={metric.label} className="flex items-center gap-4 rounded-2xl border border-white/8 bg-white/2.5 p-5">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", metric.color)}>
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.13em] text-slate-500">{metric.label}</p>
                  <p className="mt-1 text-2xl font-semibold text-white">{metric.value}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{metric.detail}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className=" border border-white/8 rounded-3xl bg-white/2.5 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                <History className="size-4" />
                Recent sessions
              </div>
              <h2 className="mt-2 text-xl font-semibold text-white">Your latest focus blocks</h2>
            </div>
            <ArrowUpRight className="size-5 text-slate-600" />
          </div>

          {summary?.recents.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/10 px-5 py-10 text-center">
              <p className="text-sm font-medium text-white">No sessions logged yet</p>
              <p className="mt-1 text-sm text-slate-500">Your first completed focus block will appear here.</p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-white/6">
              {summary?.recents.slice(0, 5).map((recent) => (
                <div key={recent.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">{recent.subject_title}</p>
                    <p className="mt-1 text-xs text-slate-600">
                      Planned {formatFocusTime(recent.planned_seconds)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <p className="text-sm font-medium tabular-nums text-slate-300">{formatFocusTime(recent.actual_seconds)}</p>
                    <span className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em]",
                      recent.status === "completed"
                        ? "bg-emerald-400/10 text-emerald-300"
                        : "bg-rose-400/10 text-rose-300",
                    )}>
                      {recent.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );

}
