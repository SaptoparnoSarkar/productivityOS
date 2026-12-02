// Stat Cards for the month.

import { CalendarSummary } from "@/types/history"

type Props = {
    summary: CalendarSummary;
}

function toHours(seconds: number): string {
    const hours = seconds / 3600;
    return hours.toFixed(1) + "h";
}


export default function MonthSummary({ summary }: Props) {

    const cards = [
        { label: "XP EARNED", value: summary.xp },
        { label: "FOCUS TIME", value: toHours(summary.seconds) },
        { label: "SESSIONS", value: summary.sessions },
        { label: "PERFECT DAYS", value: summary.perfectDays },
        { label: "BEST STREAK", value: summary.bestStreak }
    ]

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {cards.map((card) => (
                <div key={card.label} className="border border-slate-700 bg-white/5 p-5 rounded-2xl flex flex-col items-center gap-2">
                    <p className="text-slate-300 text-sm">{card.label}</p>
                    <p className="text-white text-3xl font-bold">{card.value}</p>
                </div>

            ))}
        </div>
    )
}