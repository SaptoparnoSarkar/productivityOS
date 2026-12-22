"use client";

import { ActiveCapacityBar } from "@/components/milestones/ActiveCapacityBar";
import MilestoneCard from "@/components/milestones/MilestoneCard";
import EmptyState from "@/components/ui/EmptyState";
import { getAllMilestones, setMilestoneActive } from "@/lib/api/milestones";
import { MilestoneWithSubject } from "@/types/milestone";
import { CalendarClock, Flag, Layers3, LockKeyhole, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function MilestonePage() {
  const [milestones, setMilestones] = useState<MilestoneWithSubject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchMilestones() {
      try {
        const data = await getAllMilestones();
        setMilestones(data);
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
  }, []);

  async function handleToggle(m: MilestoneWithSubject) {
    if (togglingId !== null) return;
    setTogglingId(m.id);
    try {
      await setMilestoneActive(m.id, !m.is_active);
      const freshData = await getAllMilestones();
      setMilestones(freshData);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setTogglingId(null);
    }
  }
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
          <p className="font-semibold text-red-300">Milestones could not be loaded</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
        </div>
      </main>
    );
  }

  if (milestones.length === 0)
    return (
      <div className="ml-14 mt-2 mr-12">
        <div className="mb-4">
          <h1 className="header-text">Milestones</h1>
          <p className="subheading-text">
            Activate your milestones for next week. This week's contract is
            locked.
          </p>
        </div>

        <div className="mt-16">
          <EmptyState
            icon={Flag}
            eyebrow="Define the next win"
            title="Milestones make progress visible"
            description="Open a subject and add its first milestone. You’ll be able to activate it here for XP and streak progress."
            actionLabel="Choose a subject"
            actionHref="/dashboard/subjects"
            footnote="Small commitments create meaningful momentum."
            shade="amber"
          />
        </div>
      </div>
    );

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] p-7 shadow-2xl shadow-black/20 sm:p-9">
        <div aria-hidden="true" className="absolute -right-24 -top-36 size-96 rounded-full bg-cyan-500/10 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_38%)]" />

        <div className="relative grid gap-8 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <div className="mb-5 grid size-12 place-items-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              <Flag className="size-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-300/80">
              Weekly planning
            </p>
            <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
              Choose next week's focus.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
              Select the milestones that deserve your attention. Active milestones earn XP and contribute to your streak.
            </p>
          </div>

          <div className="rounded-2xl border border-white/8 bg-black/20 p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-600">Selected</p>
                <p className="mt-1 text-3xl font-semibold text-white">
                  {milestones.filter((m) => m.is_active).length}
                  <span className="ml-1 text-base font-normal text-slate-600">/ {milestones.length}</span>
                </p>
              </div>
              <span className="grid size-11 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300">
                <Layers3 className="size-5" />
              </span>
            </div>
            <ActiveCapacityBar
              active={milestones.filter((m) => m.is_active).length}
              max={milestones.length}
            />
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/2.5 px-4 py-3">
          <span className="grid size-9 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
            <LockKeyhole className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-300">This week is locked</p>
            <p className="text-xs text-slate-600">Changes apply to the next weekly contract.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/2.5 px-4 py-3">
          <span className="grid size-9 place-items-center rounded-xl bg-amber-400/10 text-amber-300">
            <CalendarClock className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-slate-300">Plan intentionally</p>
            <p className="text-xs text-slate-600">A shorter list makes the contract easier to keep.</p>
          </div>
        </div>
      </section>

      <div className="mb-5 mt-10 flex items-end justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-cyan-300" />
            <h2 className="text-xl font-semibold text-white">Available milestones</h2>
          </div>
          <p className="mt-1 text-sm text-slate-500">Toggle milestones to shape next week&apos;s contract.</p>
        </div>
        <span className="text-xs text-slate-600">{milestones.length} total</span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {milestones.map((m) => (
          <MilestoneCard
            key={m.id}
            milestone={m}
            onToggle={() => handleToggle(m)}
            isToggling={togglingId === m.id}
          />
        ))}
      </div>
    </main>
  );
}
