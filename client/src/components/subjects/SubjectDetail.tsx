"use client";

import {
  deleteSubject,
  getSubject,
  markSubjectComplete,
} from "@/lib/api/subjects";
import { SubjectDetail } from "@/types/subject";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MilestoneList } from "../milestones/MilestoneList";
import Link from "next/link";

import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  Clock3,
  Edit2,
  Flag,
  Loader,
  LockKeyhole,
  LockOpen,
  PlusIcon,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from "lucide-react";
import formatDate from "@/lib/subjects/derive";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { promoteSubject } from "@/lib/api/showcase";

export default function SubjectDetailPage() {
  const params = useParams();
  const id = Number(params.subjectId);

  //Subject
  const [subject, setSubject] = useState<SubjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [subjectError, setSubjectError] = useState<string>("");

  //Delete
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  //Submit
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    if (Number.isNaN(id)) {
      setSubjectError("Invalid subject ID");
      setLoading(false);
      return;
    }

    async function fetchSubject() {
      try {
        const data = await getSubject(id);
        setSubject(data);
      } catch (err) {
        setSubjectError(
          err instanceof Error
            ? err.message
            : "An error occurred. Please try again",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchSubject();
  }, [id]);

  //Delete Handler
  async function handleDelete() {
    if (!window.confirm("Are you sure?")) return;

    setDeleting(true);

    try {
      await deleteSubject(id);
      router.push("/dashboard/subjects");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "An error occurred while deleting.",
      );
    } finally {
      setDeleting(false);
    }
  }

  const canComplete =
    subject?.subject.status === "pending" &&
    subject.stats.total > 0 &&
    subject.stats.done === subject.stats.total;


  //Submit Handler
  async function completeSubject() {
    setCompleting(true);
    try {
      await markSubjectComplete(id);
      await promoteSubject(id);
      toast.success("Subject complete. +500 XP");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not complete",
      );
    } finally {
      setCompleting(false);
    }
  }

  if (loading) return <div>Loading...</div>;
  if (subjectError) return <div>Error : {subjectError}</div>;
  if (!subject) return <div>Subject not found.</div>;

  const progress = subject.stats.total > 0 ? Math.round((subject.stats.done / subject.stats.total) * 100) : 0;
  const isComplete = subject.subject.status === "completed";

  const dateLabel = formatDate(subject.subject);






  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
      <Link
        href={"/dashboard/subjects"}
        className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white"
      >
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        Back to subjects
      </Link>

      <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] shadow-2xl shadow-black/20">
        <div aria-hidden="true" className="absolute -right-20 -top-40 size-105 rounded-full bg-violet-600/15 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_36%)]" />

        <div className="absolute right-5 top-5 z-10 flex gap-2">
          <Link
            href={`${id}/edit`}
            aria-label="Edit subject"
            className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-violet-400/30 hover:bg-violet-400/10 hover:text-violet-300"
          >
            <Edit2 className="size-4" />
          </Link>
          <button
            type="button"
            aria-label="Delete subject"
            onClick={handleDelete}
            disabled={deleting}
            className="grid size-10 cursor-pointer place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? <Loader className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
          </button>
        </div>

        <div className="relative grid gap-8 p-7 sm:p-9 lg:grid-cols-[1fr_300px] lg:p-10">
          <div className="flex min-w-0 flex-col">
            <div className="flex items-start gap-4 pr-24">
              <div className="grid size-14 shrink-0 place-items-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-violet-300 shadow-lg shadow-violet-950/30">
                <BookOpen className="size-6" />
              </div>
              <div className="min-w-0">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300/80">Subject workspace</span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs capitalize text-slate-300">
                    {subject.subject.type}
                  </span>
                </div>
                <h1 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                  {subject.subject.title}
                </h1>
              </div>
            </div>

            <p className="mt-6 max-w-2xl text-base leading-7 text-slate-400">
              {subject.subject.description || "No description yet. Add a short note to keep the purpose of this subject visible."}
            </p>

            <div className="mt-7 flex flex-wrap gap-3 text-sm text-slate-400">
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/3 px-3 py-2">
                <CalendarDays className="size-4 text-slate-500" />
                {dateLabel}
              </span>
              <span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/3 px-3 py-2">
                <Clock3 className="size-4 text-slate-500" />
                {subject.subject.has_pomodoro ? "Pomodoro enabled" : "Pomodoro not enabled"}
              </span>
              <span className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3 py-2",
                isComplete
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                  : "border-amber-400/20 bg-amber-400/10 text-amber-300",
              )}>
                {isComplete ? <CheckCircle2 className="size-4" /> : <Sparkles className="size-4" />}
                {isComplete ? "Completed" : "In progress"}
              </span>
            </div>
          </div>

          <aside className="flex flex-col rounded-2xl border border-white/8 bg-black/20 p-5 mt-10">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Overall progress</span>
              <span className="text-sm font-semibold text-violet-300">{progress}%</span>
            </div>
            <div className="my-6 flex justify-center">
              <div
                className="grid size-32 place-items-center rounded-full"
                style={{ background: `conic-gradient(${isComplete ? "#34d399" : "#8b5cf6"} ${progress * 3.6}deg, color-mix(in srgb, var(--color-white) 8%, transparent) 0deg)` }}
              >
                <div className="grid size-26 place-items-center rounded-full bg-[var(--th-card,#14141d)] text-center">
                  <div>
                    <strong className="block text-2xl font-semibold text-white">{subject.stats.done}/{subject.stats.total}</strong>
                    <span className="text-xs text-slate-500">milestones</span>
                  </div>
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={!canComplete || completing}
              onClick={completeSubject}
              className={cn(
                "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition",
                !canComplete
                  ? "cursor-not-allowed border border-white/[0.07] bg-white/4 text-slate-600"
                  : "cursor-pointer bg-emerald-500 text-white shadow-lg shadow-emerald-950/30 hover:-translate-y-0.5 hover:bg-emerald-400",
              )}
            >
              {!canComplete ? <LockKeyhole className="size-4" /> : <LockOpen className="size-4" />}
              {completing ? "Completing..." : isComplete ? "Subject completed" : "Complete subject"}
            </button>
          </aside>
        </div>

        <div className="relative grid border-t border-white/[0.07] sm:grid-cols-3">
          {[
            { icon: Flag, label: "Milestones", value: `${subject.stats.done} of ${subject.stats.total}`, color: "text-fuchsia-300 bg-fuchsia-400/10" },
            { icon: Zap, label: "Completion reward", value: "+500 XP", color: "text-blue-300 bg-blue-400/10" },
            { icon: Target, label: "Next target", value: subject.stats.total === 0 ? "Add a milestone" : `${subject.stats.total - subject.stats.done} remaining`, color: "text-cyan-300 bg-cyan-400/10" },
          ].map(({ icon: Icon, label, value, color }, index) => (
            <div key={label} className={cn("flex items-center gap-3 px-6 py-5", index > 0 && "border-t border-white/[0.07] sm:border-l sm:border-t-0")}>
              <span className={cn("grid size-10 place-items-center rounded-xl", color)}>
                <Icon className="size-4" />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-600">{label}</p>
                <p className="mt-1 text-sm font-semibold text-slate-200">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Milestones */}
      <section className="overflow-hidden rounded-[26px] border border-white/8 bg-[var(--th-card,#111118)]">
        <div className="flex flex-col gap-5 border-b border-white/[0.07] px-6 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span className="grid size-11 place-items-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              <Target className="size-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold text-white">Milestone roadmap</h2>
                <span className="rounded-full bg-white/6 px-2 py-0.5 text-xs text-slate-400">{subject.stats.total}</span>
              </div>
              <p className="mt-1 text-sm text-slate-500">Turn the subject into small, finishable wins.</p>
            </div>
          </div>
          {subject.stats.total > 0 && (
            <Link
              href={`/dashboard/subjects/${id}/milestones/new`}
              className={cn(
                "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-400",
                isComplete && "hidden",
              )}
            >
              <PlusIcon className="size-4" />
              Add milestone
            </Link>
          )}
        </div>

        <div className="w-full p-6">
          <MilestoneList subjectId={id} canCreate={!isComplete} />
        </div>
      </section>
    </main>
  );
}
