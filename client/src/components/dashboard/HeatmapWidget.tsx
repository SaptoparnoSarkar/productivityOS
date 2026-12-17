"use client";

import { fetchCalendar } from "@/lib/api/history";
import { leadingBlanks, todayKey } from "@/lib/history/date";
import { CalendarHistory, DayLevel } from "@/types/history";
import { useReducedMotion, motion } from "framer-motion";
import { ArrowRight, CalendarRange } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];


const LEVEL_BG: Record<DayLevel, string> = {
    none: "border border-white/5 bg-transparent", // future / no data
    empty: "bg-zinc-800",
    low: "bg-green-500/25",
    mid: "bg-green-500/50",
    full: "bg-green-500",
    gold: "bg-yellow-400",
};

const gridVariants = {
    hidden: {},
    show: { transition: { delayChildren: 0.15, staggerChildren: 0.015 } },
};
const cellVariants = {
    hidden: { opacity: 0, scale: 0.6 },
    show: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: "easeOut" } },
} as const;


export default function HeatmapWidget() {
    const today = todayKey();                 // "2026-12-07"
    const currentMonth = today.slice(0, 7);   // "2026-12"
    const blanks = leadingBlanks(currentMonth);
    const reduceMotion = useReducedMotion();

    const [data, setData] = useState<CalendarHistory | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false; // same race-guard as HistoryHero
        async function load() {
            setLoading(true);
            setError("");
            try {
                const calendar = await fetchCalendar({ month: currentMonth });
                if (!ignore) setData(calendar);
            } catch (err) {
                if (!ignore) setError(err instanceof Error ? err.message : "Something went wrong");
            } finally {
                if (!ignore) setLoading(false);
            }
        }
        load();
        return () => { ignore = true; };
    }, [currentMonth]);

    if (loading) return <div>Loading...</div>;
    if (error) return <div>{error}</div>;

    if (!data || data.days.length === 0)
        return (
            <div className="flex h-40 flex-col items-center justify-center gap-5">
                <CalendarRange className="text-[var(--th-accent,#642ee2)]" size={30} />
                <p className="cursor-default font-bold text-white">No history yet</p>
            </div>
        );

    return (
        // Scale by the card width, not the screen width, so the stats never get clipped.
        <div className="@container flex w-full flex-1 items-center justify-center">
        <Link
            href={`/dashboard/history?month=${currentMonth}`}
            className="group/heat flex flex-col items-center gap-5 @[23rem]:flex-row @[23rem]:gap-7 @[30rem]:scale-125 @[36rem]:scale-150"
        >
            <motion.div
                className="grid shrink-0 grid-cols-[repeat(7,18px)] gap-1"
                variants={gridVariants}
                initial={reduceMotion ? false : "hidden"}
                whileInView="show"
                viewport={{ once: true, amount: 0.45 }}>
                {WEEKDAYS.map((name, i) => (
                    <div key={i} className="text-center text-[10px] leading-3.5 text-slate-500">
                        {name}
                    </div>
                ))}

                {Array.from({ length: blanks }).map((_, i) => (
                    <div key={`blank-${i}`} />
                ))}

                {data.days.map((day) => {
                    const isToday = day.date === today;
                    return (
                        <motion.div
                            key={day.date}
                            title={day.date}
                            variants={cellVariants}
                            className={`size-[18px] rounded ${LEVEL_BG[day.level]} ${isToday ? "outline-2 outline-offset-1 outline-[var(--th-accent,#642ee2)]" : ""}`}
                        />
                    );
                })}
            </motion.div>

            {/* Right: stats the API already sends us */}
            <div className="flex flex-col items-center gap-3 @[23rem]:items-start @[23rem]:border-l @[23rem]:border-white/6 @[23rem]:pl-6">
                <p className="text-xs text-white/40">This month</p>
                <div className="flex gap-6">
                    <div>
                        <p className="text-2xl font-semibold text-white">{data.summary.perfectDays}</p>
                        <p className="text-[10px] text-white/30">Perfect days</p>
                    </div>
                    <div>
                        <p className="text-2xl font-semibold text-white">{data.summary.bestStreak}</p>
                        <p className="text-[10px] text-white/30">Best streak</p>
                    </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-violet-300/80 transition group-hover/heat:text-violet-200">
                    View history
                    <ArrowRight className="size-3 transition-transform group-hover/heat:translate-x-0.5" />
                </span>
            </div>
        </Link>
        </div>
    );
}
