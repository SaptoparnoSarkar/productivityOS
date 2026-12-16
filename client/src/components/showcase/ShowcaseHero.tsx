'use client';
import { type PointerEvent, useEffect, useRef, useState } from "react";
import XpBody from "./XpBody";
import { Showcase } from "@/types/showcase";
import { listShowcase } from "@/lib/api/showcase";
import { TotalSubjectHours } from "@/types/pomodoro";
import { fetchTotalSubjectHours } from "@/lib/api/pomodoro";
import { Award, BookCheck, ChevronRight, Clock3, Flame, Medal, Sparkles, Target, Trophy } from "lucide-react";
import { GhostCard } from "./GhostCard";
import EmptyState from "../ui/EmptyState";
import { useReducedMotion, motion } from "framer-motion";
import { cn } from "@/lib/utils";


export default function ShowcaseHero() {
  const reduceMotion = useReducedMotion();

  const [showcase, setShowcase] = useState<Showcase[] | null>(null);
  const [totalHours, setTotalHours] = useState<TotalSubjectHours | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  //Draggable Scroll Behaviour for Trophy Case
  const drag = useRef({ active: false, startX: 0, startScrollLeft: 0 });

  function startDrag(e: PointerEvent<HTMLOListElement>) {
    // mouse only (touch scrolls by default)
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: e.currentTarget.scrollLeft,
    }
    // keep receiving events even if the mouse leaves the list
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  //opposite drag
  function onDrag(e: PointerEvent<HTMLOListElement>) {
    if (!drag.current.active) return;
    const distance = e.clientX - drag.current.startX;
    e.currentTarget.scrollLeft = drag.current.startScrollLeft - distance;
  }

  // Release
  function endDrag() {
    drag.current.active = false;
  }

  useEffect(() => {
    async function fetch() {
      try {
        const [data, total] = await Promise.all([listShowcase(), fetchTotalSubjectHours()])
        setShowcase(data);
        setTotalHours(total);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, []);

  if (loading) return (
    <div className="animate-pulse space-y-6">
      <div className="h-64 rounded-[30px] border border-white/[0.07] bg-white/2.5" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="h-[430px] rounded-[28px] border border-white/[0.07] bg-white/2.5" />
        <div className="h-[430px] rounded-[28px] border border-white/[0.07] bg-white/2.5" />
      </div>
    </div>
  );
  if (error) return (
    <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.07] p-5 text-sm text-red-300">
      {error}
    </div>
  );
  if (!totalHours) return null;
  let milestoneCount = 0;
  let totalTrophyXp = 0;
  for (const item of showcase ?? []) {
    milestoneCount += item.milestone_count;
    totalTrophyXp += item.total_xp;
  }
  const metrics = [
    {
      label: "Completed subjects",
      value: showcase?.length ?? 0,
      detail: "chapters archived",
      icon: BookCheck,
      color: "bg-violet-400/10 text-violet-300",
    },
    {
      label: "Focus invested",
      value: `${(totalHours.total_seconds / 3600).toFixed(1)}h`,
      detail: "across all subjects",
      icon: Clock3,
      color: "bg-emerald-400/10 text-emerald-300",
    },
    {
      label: "Milestones cleared",
      value: milestoneCount,
      detail: "meaningful checkpoints",
      icon: Target,
      color: "bg-blue-400/10 text-blue-300",
    },
    {
      label: "Focus sessions",
      value: totalHours.total_sessions,
      detail: "blocks completed",
      icon: Flame,
      color: "bg-amber-400/10 text-amber-300",
    },
  ];

  return (
    <div className="relative isolate">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-0 -z-10 size-[430px] rounded-full bg-violet-500/1 blur-[120px]"
        animate={reduceMotion ? undefined : { x: [0, -24, 0], y: [0, 18, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      <section className="relative overflow-hidden rounded-[30px] border border-white/8 bg-[var(--th-card,#101019)]/90 px-6 py-7 shadow-2xl shadow-black/20 sm:px-8 lg:px-10 lg:py-9">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_0%,rgba(168,85,247,0.2),transparent_38%)]" />
        <div className="relative flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/8 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
              <Sparkles className="size-3.5" />
              Achievement archive
            </div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Proof of the work you finished.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              Every completed subject becomes a permanent marker of the time,
              discipline, and momentum you invested.
            </p>
          </div>
          <div className="flex items-center gap-4 rounded-2xl border border-white/8 bg-black/20 px-5 py-4">
            <span className="grid size-12 place-items-center rounded-xl bg-amber-400/10 text-amber-300">
              <Award className="size-5" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.13em] text-slate-500">Trophy XP</p>
              <p className="mt-1 text-2xl font-semibold text-white">{totalTrophyXp.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Metric Cards */}
      <section className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.label}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="flex items-center gap-4 rounded-2xl border border-white/8 bg-white/2.5 p-4"
            >
              <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", metric.color)}>
                <Icon className="size-5" />
              </span>

              <div>
                <p className="text-slate-500 text-xs uppercase">{metric.label}</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <p className="text-2xl font-semibold text-white">{metric.value}</p>
                  <p className="text-xs text-slate-600 2xl:block hidden">{metric.detail}</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </section>




      {/* Trophy Section */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="min-w-0 rounded-[28px] border border-white/8 bg-white/2 p-5 sm:p-7">
          <div className="flex items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Completed Chapters</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Trophy Case</h2>
              <p className="mt-2 text-sm text-slate-500">Drag to revisit the moments that moved you forward.</p>
            </div>
            <span className="rounded-full border border-white/7 bg-white/3 px-3 py-1.5 text-xs text-slate-500 sm:block hidden">
              {showcase?.length ?? 0} collected
            </span>
          </div>


          {(!showcase || showcase.length === 0) ? (
            <div className="mt-6">
              <EmptyState
                icon={Trophy}
                eyebrow="The story starts here"
                title="Your hall of fame is waiting"
                description="Complete a subject with at least one milestone and its story will be preserved here."
                actionLabel="Go to subjects"
                actionHref="/dashboard/subjects"
                footnote="Every finished chapter deserves a place on the wall."
                shade="amber"
                compact
              />
            </div>
          ) : (
            <div className="relative mt-7 w-full">
              <ol className="flex gap-5 pb-28 overflow-x-auto select-none cursor-grab active:cursor-grabbing no-scrollbar"
                onPointerDown={startDrag}
                onPointerMove={onDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                {showcase.map((item, index) => (
                  <li key={item.id} className="relative w-75 shrink-0 snap-start">
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index, 5) * 0.06 }}
                      className="relative group flex flex-col min-h-[230px] overflow-hidden border border-violet-400/15 rounded-3xl bg-linear-to-br from-violet-500/1.3 via-white/3.5 to-transparent p-5 "
                      draggable={false}
                    >
                      <div className="absolute -right-12 -top-12 size-36 rounded-full bg-violet-400/10 blur-3xl transition group-hover:bg-violet-400/20" />
                      <div className="relative flex items-start justify-between gap-4">
                        <span className="grid size-11 place-items-center rounded-xl border border-amber-400/15 bg-amber-400/10 text-amber-300">
                          <Medal className="size-5" />
                        </span>
                        <span className="text-xs font-medium text-violet-300">#{(index + 1).toString().padStart(2, "0")}</span>
                      </div>
                      <h3 className="relative mt-7 text-2xl text-white line-clamp-2">{item.subject_title}</h3>
                      <div className="relative mt-auto flex flex-warp gap-2 pt-5 text-xs">
                        <p className="border border-white/[0.07] rounded-lg bg-black/20 px-2.5 py-1.5 text-slate-300">{item.total_xp.toLocaleString()} XP</p>
                        <p className="border border-white/[0.07] rounded-lg bg-black/20 px-2.5 py-1.5 text-slate-300">{item.milestone_count} milestone</p>
                        <p className="border border-white/[0.07] rounded-lg bg-black/20 px-2.5 py-1.5 text-slate-300">{(item.total_seconds / 3600).toFixed(1)}h</p>
                      </div>
                    </motion.div>

                    <div className="absolute -bottom-[31px] left-1/2 size-3 -translate-x-1/2 rounded-full bg-violet-400 ring-4 ring-violet-400/15" />
                    <time className="absolute -bottom-[60px] left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-slate-500">
                      {new Date(item.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                    </time>
                  </li>
                ))}
                <GhostCard />
              </ol>

              <div className="pointer-events-none absolute bottom-[51px] left-0 right-2 h-px bg-linear-to-r from-violet-400/40 via-white/10 to-transparent" />
              <ChevronRight className="pointer-events-none absolute bottom-[51px] right-0 size-4 translate-y-1/2 text-slate-600" />
            </div>
          )}
        </section>
        <aside className="w-full min-w-0">
          <XpBody />
        </aside>
      </div>
    </div>

  )
}
