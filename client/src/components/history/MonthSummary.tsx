// Stat Cards for the month.

import { CalendarSummary } from "@/types/history"
import { Clock3, Flame, Sparkles, Target, Timer } from "lucide-react";
import { memo } from "react";

type Props = {
    summary: CalendarSummary;
}

function toHours(seconds: number): string {
    const hours = seconds / 3600;
    return hours.toFixed(1) + "h";
}

function MonthSummary({ summary }: Props) {

    const cards = [
        { label: "XP earned", value: summary.xp.toLocaleString(), icon: Sparkles, color: "bg-violet-400/10 text-violet-300" },
        { label: "Focus time", value: toHours(summary.seconds), icon: Clock3, color: "bg-blue-400/10 text-blue-300" },
        { label: "Sessions", value: summary.sessions, icon: Timer, color: "bg-cyan-400/10 text-cyan-300" },
        { label: "Perfect days", value: summary.perfectDays, icon: Target, color: "bg-emerald-400/10 text-emerald-300" },
        { label: "Best streak", value: summary.bestStreak, icon: Flame, color: "bg-amber-400/10 text-amber-300" }
    ]

    return (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {cards.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/2.5 p-4">
                    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}>
                        <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-xs uppercase tracking-[0.12em] text-slate-600">{label}</p>
                        <p className="mt-1 text-xl font-semibold tabular-nums text-white">{value}</p>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default memo(MonthSummary);
