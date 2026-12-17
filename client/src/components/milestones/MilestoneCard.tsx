import { cn } from "@/lib/utils";
import { MilestoneWithSubject } from "@/types/milestone";
import Spinner from "../ui/spinner";
import { CalendarDays, ChevronRight, Goal, Hash, ListChecks } from "lucide-react";
import { Toggle } from "../ui/Toggle";
import { motion } from "framer-motion"
import Link from "next/link";

type Props = {
  milestone: MilestoneWithSubject;
  onToggle: (m: MilestoneWithSubject) => void;
  isToggling: boolean;
};

export default function MilestoneCard({
  milestone,
  onToggle,
  isToggling,
}: Props) {
  const progress = milestone.target > 0 ? Math.min(100, Math.round((milestone.current_progress / milestone.target) * 100)) : 0;
  const TypeIcon = milestone.type === "counter" ? Hash : ListChecks;

  return (

    <motion.article
      layout
      className={cn(
        "group relative flex min-h-72 flex-col overflow-hidden rounded-2xl border p-5 transition-colors",
        milestone.is_active
          ? "border-cyan-400/25 bg-cyan-400/4.5 shadow-lg shadow-cyan-950/10"
          : "border-white/8 bg-white/2.5 hover:border-white/15",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 top-0 h-px",
          milestone.is_active
            ? "bg-linear-to-r from-transparent via-cyan-300/80 to-transparent"
            : "bg-transparent",
        )}
      />
      {isToggling && (
        <span className="absolute inset-0 z-20 grid place-items-center bg-[var(--th-card,#101018)]/70 backdrop-blur-sm">
          <Spinner />
        </span>
      )}

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              milestone.is_active
                ? "bg-cyan-400/10 text-cyan-300"
                : "bg-white/6 text-slate-500",
            )}>
              <span className={cn("size-1.5 rounded-full", milestone.is_active ? "bg-cyan-300" : "bg-slate-600")} />
              {milestone.is_active ? "Selected" : "Not selected"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/8 px-2.5 py-1 text-xs capitalize text-slate-500">
              <TypeIcon className="size-3" />
              {milestone.type}
            </span>
          </div>
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.14em] text-slate-600">
            {milestone.subject_name}
          </p>
          <Link
            href={`/dashboard/subjects/${milestone.subject_id}/milestones/${milestone.id}`}
            className="mt-1 flex items-center gap-2"
          >
            <h2 className="truncate text-xl font-semibold text-white transition group-hover:text-cyan-200">
              {milestone.title}
            </h2>
            <ChevronRight className="size-4 shrink-0 text-slate-700 transition group-hover:translate-x-0.5 group-hover:text-cyan-300" />
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-slate-600">Current progress</span>
          <span className="font-medium tabular-nums text-slate-400">
            {milestone.current_progress} / {milestone.target}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/[0.07]">
          <div
            className={cn(
              "h-full rounded-full",
              milestone.is_done
                ? "bg-emerald-400"
                : "bg-linear-to-r from-cyan-500 to-violet-400",
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/4 px-2.5 py-1.5">
          <Goal className="size-3.5" />
          {milestone.daily_minimum
            ? `${milestone.daily_minimum} ${milestone.daily_minimum_unit ?? ""} / day`
            : "No daily minimum"}
        </span>
        {milestone.weekly_minimum && (
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/4 px-2.5 py-1.5">
            <CalendarDays className="size-3.5" />
            {milestone.weekly_minimum} days / week
          </span>
        )}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-white/[0.07] pt-5">
        <div>
          <p className="text-sm font-medium text-slate-300">Include next week</p>
          <p className="mt-0.5 text-xs text-slate-600">
            {milestone.is_active ? "XP and streak eligible" : "Not part of the contract"}
          </p>
        </div>
        <Toggle
          checked={milestone.is_active}
          onChange={() => onToggle(milestone)}
          disabled={isToggling}
        />
      </div>
    </motion.article>
  );
}

