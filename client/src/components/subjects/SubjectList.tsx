"use client";

import { listSubjects } from "@/lib/api/subjects";
import { Subject } from "@/types/subject";
import { useEffect, useState } from "react";
import { SubjectCard } from "./SubjectCard";
import { GhostCard } from "./GhostCard";
import { cn } from "@/lib/utils";
import { ArrowRight, BookOpen, CheckCircle2, CircleDotDashed, Layers3, Plus } from "lucide-react";
import EmptyState from "../ui/EmptyState";
import Link from "next/link";

const FILTERS = ["all", "pending", "completed"] as const;
type Filter = (typeof FILTERS)[number];

export function SubjectList() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [filter, setFilter] = useState<Filter>("all");


  useEffect(() => {
    setError("");
    setLoading(true);
    async function fetchSubjects() {
      try {
        const data = await listSubjects();
        setSubjects(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "An error occurred. Please try again.",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchSubjects();
  }, []);

  //derive visible subjects
  const visible =
    filter === "all" ? subjects : subjects.filter((s) => s.status === filter);

  //Render states in order:
  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-6 py-8">
        <div className="animate-pulse rounded-[30px] border border-white/[0.07] bg-white/2.5] p-9">
          <div className="h-3 w-28 rounded-full bg-white/10" />
          <div className="mt-5 h-12 w-2/5 rounded-xl bg-white/10" />
          <div className="mt-4 h-4 w-1/2 rounded-full bg-white/[0.07]" />
          <div className="mt-10 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-24 rounded-2xl bg-white/5" />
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
          <p className="font-semibold text-red-300">Subjects could not be loaded</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
        </div>
      </main>
    );
  }

  const pendingCount = subjects.filter((subject) => subject.status === "pending").length;
  const completedCount = subjects.filter((subject) => subject.status === "completed").length;
  const completionPercentage = subjects.length > 0
    ? Math.round((completedCount / subjects.length) * 100)
    : 0;

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] p-7 shadow-2xl shadow-black/20 sm:p-9">
        <div aria-hidden="true" className="absolute -right-24 -top-36 size-96 rounded-full bg-violet-500/15 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_38%)]" />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-5 grid size-12 place-items-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-violet-300">
              <BookOpen className="size-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300/80">
              Subject library
            </p>
            <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              Your learning map.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
              Organize the areas you want to master, connect them to milestones, and keep every focus session moving in one direction.
            </p>
          </div>

          <Link
            href="/dashboard/subjects/new"
            className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5 hover:bg-violet-400"
          >
            <Plus className="size-4" />
            Create subject
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="relative mt-9 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Total subjects", value: subjects.length, icon: Layers3, color: "bg-violet-400/10 text-violet-300" },
            { label: "In progress", value: pendingCount, icon: CircleDotDashed, color: "bg-amber-400/10 text-amber-300" },
            { label: "Completed", value: completedCount, icon: CheckCircle2, color: "bg-emerald-400/10 text-emerald-300" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/15 p-4">
              <span className={cn("grid size-10 place-items-center rounded-xl", color)}>
                <Icon className="size-4" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.13em] text-slate-600">{label}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-white">{value}</p>
              </div>
            </div>
          ))}
        </div>

        {subjects.length > 0 && (
          <div className="relative mt-5">
            <div className="mb-2 flex justify-between text-xs">
              <span className="text-slate-600">Library completion</span>
              <span className="font-semibold text-slate-400">{completionPercentage}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        )}
      </section>

      {subjects.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={BookOpen}
            eyebrow="Your first workspace"
            title="Turn an ambition into a subject"
            description="Create a subject to give your milestones, focus sessions, and progress a place to live."
            actionLabel="Create your first subject"
            actionHref="/dashboard/subjects/new"
            footnote="One subject. One clear direction."
          />
        </div>
      ) : (
        <>
          <section className="mb-5 mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Your subjects</h2>
              <p className="mt-1 text-sm text-slate-500">
                Showing {visible.length} of {subjects.length} subjects
              </p>
            </div>
            <div className="inline-flex w-fit rounded-xl border border-white/8 bg-white/2.5 p-1">
              {FILTERS.map((item) => {
                const count = item === "all"
                  ? subjects.length
                  : item === "pending"
                    ? pendingCount
                    : completedCount;
                return (
                  <button
                    key={item}
                    onClick={() => setFilter(item)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition",
                      filter === item
                        ? "bg-white/9 text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-300",
                    )}
                  >
                    {item === "all" ? "All" : item === "pending" ? "In progress" : "Completed"}
                    <span className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] tabular-nums",
                      filter === item ? "bg-violet-400/15 text-violet-300" : "bg-white/5] text-slate-600",
                    )}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 px-6 py-14 text-center">
              <p className="font-medium text-slate-300">
                No {filter === "completed" ? "completed" : "in-progress"} subjects yet
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {filter === "completed"
                  ? "Completed subjects will collect here."
                  : "Create a subject to start building momentum."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visible.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
              {(filter === "all" || filter === "pending") && <GhostCard />}
            </div>
          )}
        </>
      )}
    </main>
  );
}