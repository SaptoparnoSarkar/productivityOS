"use client";

import { listMilestones } from "@/lib/api/milestones";
import { cn } from "@/lib/utils";
import { Milestone } from "@/types/milestone";
import { useReducedMotion, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, ChevronRight, Circle, Flag, Goal, Hash, ListChecks } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Prop = {
  subjectId: number;
  canCreate: boolean;
};

export function MilestoneList({ subjectId, canCreate }: Prop) {
  const [milestone, setMilestone] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    setError("");
    setLoading(true);
    async function fetchMilestones() {
      try {
        const data = await listMilestones(subjectId);
        setMilestone(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "An error occured. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchMilestones();
  }, [subjectId]);

  const reduceMotion = useReducedMotion();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <>
      {milestone.length === 0 ? (
        <div className="relative overflow-hidden rounded-2xl border border-dashed border-white/10 bg-white/2 px-6 py-12 text-center">
          <div aria-hidden="true" className="absolute left-1/2 top-0 h-32 w-64 -translate-x-1/2 rounded-full bg-violet-500/10 blur-3xl" />
          <div className="relative mx-auto mb-6 flex w-fit items-center">
            <span className="grid size-10 place-items-center rounded-full border border-violet-400/20 bg-[var(--th-raised,#171721)] text-violet-300">
              <Flag className="size-4" />
            </span>
            <span className="h-px w-12 border-t border-dashed border-white/15" />
            <span className="grid size-8 place-items-center rounded-full border border-white/10 bg-[var(--th-raised,#171721)] text-slate-600">
              <Circle className="size-3" />
            </span>
            <span className="h-px w-12 border-t border-dashed border-white/15" />
            <span className="grid size-8 place-items-center rounded-full border border-white/10 bg-[var(--th-raised,#171721)] text-slate-600">
              <CheckCircle2 className="size-3" />
            </span>
          </div>
          <h3 className="text-xl font-semibold text-white">Plot the first checkpoint</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            A milestone turns this subject into a concrete next step you can measure and finish.
          </p>
          {canCreate && (
            <Link
              className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-400"
              href={`/dashboard/subjects/${subjectId}/milestones/new`}
            >
              Create first milestone
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      ) : (
        <ol className="relative">
          {milestone.map((m, index) => {
            const pct = m.target > 0
              ? Math.min(100, Math.round((m.current_progress / m.target) * 100))
              : 0;
            const done = m.is_done || pct === 100;
            const isLast = index === milestone.length - 1;
            const TypeIcon = m.type === "counter" ? Hash : ListChecks;

            return (
              <motion.li
                key={m.id}
                className="relative flex gap-4 pb-4 last:pb-0"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
              >
                {/* Timeline rail */}
                <div className="relative flex w-10 shrink-0 flex-col items-center">
                  <span
                    className={cn(
                      "relative z-10 grid size-10 place-items-center rounded-full border text-sm font-semibold",
                      done
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : m.is_active
                          ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-300"
                          : "border-white/10 bg-[var(--th-raised,#171721)] text-slate-500",
                    )}
                  >
                    {done ? <CheckCircle2 className="size-4" /> : index + 1}
                  </span>
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-10 -bottom-4 w-px",
                        done ? "bg-emerald-400/30" : "bg-white/10",
                      )}
                    />
                  )}
                </div>

                <Link
                  href={`/dashboard/subjects/${subjectId}/milestones/${m.id}`}
                  className="group block min-w-0 flex-1 rounded-2xl border border-white/8 bg-white/2.5 p-5 transition duration-300 hover:-translate-y-0.5 hover:border-cyan-400/25 hover:bg-cyan-400/4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/4] px-2.5 py-1 text-xs capitalize text-slate-300">
                          <TypeIcon className="size-3 text-slate-500" />
                          {m.type}
                        </span>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                            done
                              ? "bg-emerald-400/10 text-emerald-300"
                              : m.is_active
                                ? "bg-cyan-400/10 text-cyan-300"
                                : "bg-amber-400/10 text-amber-300",
                          )}
                        >
                          <span
                            className={cn(
                              "size-1.5 rounded-full",
                              done ? "bg-emerald-300" : m.is_active ? "bg-cyan-300" : "bg-amber-300",
                            )}
                          />
                          {done ? "Completed" : m.is_active ? "Active" : "Inactive, activate to earn XP"}
                        </span>
                      </div>
                      <h3 className="truncate text-lg font-semibold text-white">{m.title}</h3>
                      {m.description && (
                        <p className="mt-1 line-clamp-1 text-sm text-slate-500">{m.description}</p>
                      )}
                    </div>
                    <ChevronRight className="mt-1 size-5 shrink-0 text-slate-700 transition group-hover:translate-x-0.5 group-hover:text-cyan-300" />
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                    <div className="flex flex-1 items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                        <motion.div
                          className={cn(
                            "h-full origin-left rounded-full",
                            done
                              ? "bg-gradient-to-r from-emerald-500 to-emerald-300"
                              : "bg-gradient-to-r from-cyan-500 to-violet-400",
                          )}
                          style={{ width: `${pct}%` }}
                          initial={reduceMotion ? false : { scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.8, delay: 0.15 + index * 0.06, ease: "easeOut" }}
                        />
                      </div>
                      <span className="w-10 text-right text-xs font-semibold tabular-nums text-slate-400">
                        {pct}%
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="tabular-nums">
                        <strong className={cn("text-sm", done ? "text-emerald-300" : "text-slate-200")}>
                          {m.current_progress}
                        </strong>
                        {" / "}
                        {m.target}
                        {m.type === "counter" && m.daily_minimum_unit ? ` ${m.daily_minimum_unit}` : ""}
                      </span>
                      {m.daily_minimum && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-white/4 px-2 py-1">
                          <Goal className="size-3" />
                          {m.daily_minimum}/day
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.li>
            );
          })}
        </ol>
      )}
    </>
  );
}
