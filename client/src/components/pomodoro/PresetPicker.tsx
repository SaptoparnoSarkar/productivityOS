import { PRESETS } from "@/lib/pomodoro/pomodoro";
import { cn } from "@/lib/utils";
import { PresetSeconds } from "@/types/pomodoro";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

type Props = {
  value: PresetSeconds;
  onChange: (seconds: PresetSeconds) => void;
  disabled: boolean;
};

const WINDOW = 4;
const STEP = 2;
const MAX_START = PRESETS.length - WINDOW;

export function PresetPicker({ value, onChange, disabled = false }: Props) {
  const [start, setStart] = useState(0);
  const shift = (dir: number) =>
    setStart((s) => Math.min(MAX_START, Math.max(0, s + dir * STEP)));
  const visible = PRESETS.slice(start, start + WINDOW);
  return (
    <div className="flex w-full items-center gap-1 whitespace-nowrap">
      <button
        type="button"
        onClick={() => shift(-1)}
        disabled={disabled || start === 0}
        aria-label="Previous focus presets"
        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-white/[0.07] text-slate-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
      >
        <ChevronLeft size={18} />
      </button>

      {visible.map((p) => (
        <button
          key={p.seconds}
          type="button"
          onClick={() => onChange(p.seconds)}
          disabled={disabled}
          className={cn(
            "min-w-0 flex-1 cursor-pointer rounded-xl border px-2 py-2.5 text-sm transition disabled:cursor-not-allowed",
            p.seconds === value
              ? "border-violet-400/30 bg-violet-400/15 font-semibold text-violet-200 shadow-[0_0_20px_rgba(139,92,246,0.08)]"
              : "border-white/8 bg-white/2 text-slate-400 hover:border-white/[0.14] hover:bg-white/5 hover:text-white",
          )}
        >
          <p className="whitespace-nowrap">{p.minutes}m</p>
        </button>
      ))}
      <button
        type="button"
        onClick={() => shift(+1)}
        disabled={disabled || start === MAX_START}
        aria-label="Next focus presets"
        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-white/[0.07] text-slate-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-25"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
