"use client";

import { getXpSummary } from "@/lib/api/xp";
import { XpSummaryResponse } from "@/types/xp";
import { Award, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function XpRankWidget() {
  const [data, setData] = useState<XpSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError("");
      try {
        const data = await getXpSummary();
        setData(data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load XP data",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading)
    return <div className="text-center text-slate-500"> Loading Rank...</div>;
  if (error) return <div className="text-center text-red-500">{error}</div>;
  if (!data) return null;

  // Destructure the summary for UX purposes
  const { totalXp, rank, progress } = data.summary;

  const isMax = progress.percent === 100;

  return (
    <div className="flex w-full flex-1 flex-col">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-400/10 text-amber-300">
          <Award className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.14em] text-slate-500">Current rank</p>
          <p className="truncate font-semibold text-white">{rank.name}</p>
        </div>
      </div>

      <div className="mt-6 flex items-baseline justify-between">
        <p className="text-3xl font-semibold tabular-nums tracking-tight text-white">
          {totalXp.toLocaleString()}
          <span className="ml-1.5 text-sm font-medium text-slate-500">XP</span>
        </p>
        <span
          className={`rounded-md px-2 py-1 text-xs font-semibold tabular-nums ${isMax ? "bg-amber-400/10 text-amber-300" : "bg-cyan-400/10 text-cyan-300"}`}
        >
          {progress.percent}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Progress to next rank"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percent}
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/8"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-700 ${isMax ? "bg-amber-500" : "bg-cyan-500"}`}
          style={{ width: `${progress.percent}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-400">{progress.text}</p>

      <Link
        href="/dashboard/xp"
        className="group/log mt-auto inline-flex items-center gap-1 self-end pt-6 text-xs font-medium text-slate-500 transition hover:text-white"
      >
        View log
        <ChevronRight className="size-4 transition-transform group-hover/log:translate-x-0.5" />
      </Link>
    </div>
  );
}
