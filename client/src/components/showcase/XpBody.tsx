"use client";
import { getXpSummary } from "@/lib/api/xp";
import { XpSummaryResponse } from "@/types/xp";
import { Check, ChevronUp, Crown, LockKeyhole, Shield, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export default function XpBody() {
  const [data, setData] = useState<XpSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getXpSummary();

        setData(data);

      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load Xp data",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) return <div> Loading..</div>;
  if (error) return <div> Error..</div>;
  if (!data) return null;


  const { totalXp, rank, progress } = data.summary;

  const RANKS = [
    { name: "Recruit", minXp: 0 },
    { name: "Corporal", minXp: 500 },
    { name: "Sergeant", minXp: 1500 },
    { name: "Lieutenant", minXp: 3500 },
    { name: "Vice Captain", minXp: 7000 },
    { name: "Captain", minXp: 13000 },
    { name: "Sergeant Major", minXp: 22000 },
    { name: "Major", minXp: 35000 },
    { name: "Lieutenant Colonel", minXp: 55000 },
    { name: "Colonel", minXp: 80000 },
    { name: "General", minXp: 150000 },
    { name: "Napoleon", minXp: 300000 },
  ];

  const currentIndex = RANKS.findIndex((item) => item.name === rank.name)
  const nextRank = RANKS[currentIndex + 1];

  return (
    <div className="flex flex-col gap-4">
      <section className="relative overflow-hidden  border border-violet-400/15 rounded-[28px] bg-linear-to-br from-violet-500/[0.14] via-white/3 to-transparent p-6">
        <div className="absolute -right-12 -top-14 size-40 rounded-full bg-violet-400/15 blur-3xl" />
        <div className="relative flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Lifetime experience</p>
          <Sparkles className="size-4 text-amber-300" />
        </div>
        <p className="relative mt-5 text-4xl font-semibold tracking-tight text-white">{totalXp.toLocaleString()} <span className="text-base text-violet-300">XP</span></p>
        <div className="relative mt-5 h-2 w-full overflow-hidden rounded-full bg-white/8">
          <div
            className={`h-full rounded-full transition-[width] duration-700 ${progress.percent === 100 ? "bg-amber-400" : "bg-linear-to-r from-violet-500 to-fuchsia-400"}`}
            style={{ width: `${progress.percent}%` }}
          />
        </div>
        <div className="relative mt-3 flex items-center justify-between gap-4 text-xs">
          <span className="font-medium text-slate-300">{progress.text}</span>
          <span className="tabular-nums text-slate-500">{progress.percent}%</span>
        </div>
        {nextRank && (
          <p className="relative mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-4 text-xs text-slate-500">
            <ChevronUp className="size-3.5 text-violet-300" />
            Next rank at {nextRank.minXp.toLocaleString()} XP
          </p>
        )}
      </section>

      <section className="rounded-[28px] border border-white/8 bg-white/2.5 p-5">
        <div className="flex items-center justify-between px-1">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Rank journey</p>
            <h2 className="mt-2 text-xl font-semibold text-white">{rank.name}</h2>
          </div>
          <span className="grid size-10 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
            <Crown className="size-4.5" />
          </span>
        </div>
        <div className="mt-5 max-h-90 overflow-y-auto pr-1 [scrollbar-color:rgba(148,163,184,0.2)_transparent] [scrollbar-width:thin]">
          {RANKS.map((r) => {
            const isCurrent = r.name === rank.name;
            const isUnlocked = totalXp >= r.minXp;
            return (
              <div
                key={r.name}
                className={`relative mt-1 flex select-none items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${isCurrent
                  ? "bg-violet-500/12 ring-1 ring-violet-400/25 text-violet-200"
                  : isUnlocked
                    ? "text-slate-300"
                    : "text-slate-600"
                  }`}
              >
                <span>
                  {isUnlocked && !isCurrent && (
                    <Check className="size-3.5 text-emerald-400" />
                  )}
                  {isCurrent && (
                    <Shield className="size-3.5 fill-violet-500 text-violet-300" />
                  )}
                  {!isUnlocked && (
                    <LockKeyhole className="size-3.5" />
                  )}
                </span>

                <span className="font-medium">{r.name}</span>
                <span className="ml-auto text-xs tabular-nums">
                  {r.minXp.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
