// Preset card + XP card

import { PresetPicker } from "./PresetPicker";
import { PomodoroSessionWire, PresetSeconds } from "@/types/pomodoro";
import { calculatePauseBudget, formatMMSS, PRESETS } from "@/lib/pomodoro/pomodoro";
import { Award, Clock3, LockKeyhole, TrendingUp } from "lucide-react";

type PomodoroSidePanelProps = {
  displayedPreset: PresetSeconds;
  setSelectedPreset: (seconds: PresetSeconds) => void;
  session: PomodoroSessionWire | null;
};

export default function PomodoroSidePanel({
  setSelectedPreset,
  displayedPreset,
  session,
}: PomodoroSidePanelProps) {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="rounded-[26px] border border-white/[0.08] bg-white/[0.025] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Focus length</p>
            <h2 className="mt-2 text-xl font-semibold text-white">Choose your block</h2>
          </div>
          <span className="grid size-10 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
            <Clock3 className="size-4.5" />
          </span>
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Match the session to the size of the work. You can&apos;t change it once started.
        </p>
        <div className="mt-5">
          <PresetPicker
            value={displayedPreset}
            onChange={setSelectedPreset}
            disabled={!!session}
          />
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden rounded-[26px] border border-violet-400/15 bg-gradient-to-br from-violet-500/[0.13] via-white/[0.03] to-transparent p-5 sm:p-6">
        <div className="absolute -right-12 -top-12 size-40 rounded-full bg-violet-400/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">Session reward</p>
            <Award className="size-5 text-amber-300" />
          </div>
          <div className="mt-6 flex items-end gap-2">
            <p className="text-6xl font-semibold tracking-tight text-white">
              {PRESETS.find((p) => p.seconds === displayedPreset)?.xp ?? 0}
            </p>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-violet-300">XP</p>
          </div>
          <div className="mt-5 flex items-center gap-2 text-sm text-emerald-300">
            <TrendingUp className="size-4" />
            Earned when the focus block is completed
          </div>

          <div className="mt-7 grid gap-3">
            <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/15 px-4 py-3">
              <span className="text-sm text-slate-500">Planned focus</span>
              <span className="text-sm font-medium text-white">{formatMMSS(displayedPreset)}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-black/15 px-4 py-3">
              <span className="text-sm text-slate-500">Pause allowance</span>
              <span className="text-sm font-medium text-white">{formatMMSS(calculatePauseBudget(displayedPreset))}</span>
            </div>
          </div>

          {session && (
            <div className="mt-5 flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2.5 text-xs text-slate-400">
              <LockKeyhole className="size-3.5 text-violet-300" />
              Session settings are locked while active
            </div>
          )}
        </div>
      </div>
    </div>
  );
}