"use client";

import { deleteMilestone, getMilestone } from "@/lib/api/milestones";
import { GoalVersion, Milestone } from "@/types/milestone";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ChecklistItemsList from "../checklist/ChecklistItemsList";
import CounterDisplay from "../counter/CounterDisplay";
import Link from "next/link";
import { ArrowLeft, Clock3, Edit2, Hash, ListChecks, Loader, Trash2, TypeIcon } from "lucide-react";

export default function MilestoneDetail() {
  const params = useParams();
  const milestoneId = Number(params.milestoneId);
  const subjectId = Number(params.subjectId);

  //States
  const [milestone, setMilestone] = useState<Milestone | null>(null);
  const [pendingGoals, setPendingGoals] = useState<GoalVersion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  //Delete
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    if (Number.isNaN(subjectId)) {
      setError("Invalid subject Id");
      setLoading(false);
      return;
    }
    if (Number.isNaN(milestoneId)) {
      setError("Invalid milestone Id");
      setLoading(false);
      return;
    }
    async function fetchMilestone() {
      try {
        const data = await getMilestone(milestoneId);
        setMilestone(data.milestone);
        setPendingGoals(data.pendingGoals);
      } catch (error) {
        setError(error instanceof Error ? error.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    }
    fetchMilestone();
  }, [subjectId, milestoneId]);

  //Delete Handler
  async function handleDelete() {
    if (!window.confirm(`Delete this milestone?`)) return;
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteMilestone(subjectId, milestoneId);
      router.push(`/dashboard/subjects/${subjectId}`);
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "An error occurred.",
      );
    }
    setDeleting(false);
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="render-error">{error}</p>;
  if (!milestone) return <p>Milestone not found.</p>;

  const typeLabel = milestone.type === "counter" ? "Counter" : "Checklist";
  const TypeIcon = milestone.type === "counter" ? Hash : ListChecks;
  const hasGoals = Boolean(milestone.daily_minimum || milestone.weekly_minimum);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-8">
      <Link
        href={`/dashboard/subjects/${subjectId}`}
        className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white"
      >
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        Back to subject
      </Link>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] p-7 shadow-2xl shadow-black/20 sm:p-9">
        <div aria-hidden="true" className="absolute -right-24 -top-40 size-[380px] rounded-full bg-amber-500/10 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_36%)]" />

        <div className="relative flex items-start justify-between gap-6">
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300/80">Milestone</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                <TypeIcon className="size-3 text-amber-300" />
                {typeLabel}
              </span>
              <span
                className={
                  milestone.is_active
                    ? "inline-flex items-center gap-1.5 rounded-full bg-cyan-400/10 px-2.5 py-1 text-xs font-medium text-cyan-300"
                    : "inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-300"
                }
              >
                <span className={milestone.is_active ? "size-1.5 rounded-full bg-cyan-300" : "size-1.5 rounded-full bg-amber-300"} />
                {milestone.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            <h1 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-5xl">{milestone.title}</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
              {milestone.description || "No description yet. Edit this milestone to add what success looks like."}
            </p>
          </div>

          <div className="flex shrink-0 gap-2">
            <Link
              href={`/dashboard/subjects/${subjectId}/milestones/${milestoneId}/edit`}
              aria-label="Edit milestone"
              className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-amber-400/30 hover:bg-amber-400/10 hover:text-amber-300"
            >
              <Edit2 className="size-4" />
            </Link>
            <button
              type="button"
              aria-label="Delete milestone"
              onClick={handleDelete}
              disabled={deleting}
              className="grid size-10 cursor-pointer place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? <Loader className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
            </button>
          </div>
        </div>

        {deleteError && (
          <p className="relative mt-5 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">{deleteError}</p>
        )}
      </section>


      {/* Tracker */}
      <section className="rounded-[26px] border border-white/8 bg-[var(--th-card,#111118)] p-6 sm:p-8">
        {milestone.type === "checklist" ? (
          <ChecklistItemsList milestoneId={milestoneId} />
        ) : (
          <CounterDisplay milestoneId={milestoneId} />
        )}
      </section>

      {pendingGoals && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.07] p-4">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-300" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-300">Scheduled changes, effective next week</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {pendingGoals.daily_minimum != null && (
                <span className="rounded-lg border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-slate-300">
                  Daily: {pendingGoals.daily_minimum} {pendingGoals.daily_minimum_unit}
                </span>
              )}
              {pendingGoals.weekly_minimum != null && (
                <span className="rounded-lg border border-white/10 bg-white/4 px-2.5 py-1 text-xs text-slate-300">
                  Weekly: {pendingGoals.weekly_minimum} {pendingGoals.weekly_minimum === 1 ? "day" : "days"}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
