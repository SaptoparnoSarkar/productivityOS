"use client";

import { fetchDay } from "@/lib/api/history";
import { cn } from "@/lib/utils";
import { DayHistory } from "@/types/history";
import { formatDate, parseISO } from "date-fns";
import { CalendarSearch, Check, CheckCircle2, CircleMinus, Clock3, Focus, Timer, XCircle, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Props = {
    selectedDate: string | null;
}

export default function DayPanel({ selectedDate }: Props) {
    const [data, setData] = useState<DayHistory | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("")

    useEffect(() => {
        if (!selectedDate) {
            setData(null);
            setError("");
            setLoading(false);
            return;
        }
        const targetDate = selectedDate;

        let ignore = false;
        setError("")
        setLoading(true);

        async function load() {
            try {
                const day = await fetchDay({ date: targetDate })
                if (!ignore) setData(day)
            } catch (error) {
                if (!ignore) setError(error instanceof Error ? error.message : "Something went wrong")
            } finally {
                if (!ignore) setLoading(false)
            }
        }

        load();
        return () => {
            ignore = true
        }
    }, [selectedDate])

    const formattedDate = data?.date ? formatDate(parseISO(data.date), "EEEE, d MMMM") : '';
    const reduceMotion = useReducedMotion();

    return (
        <main className="min-h-[560px] rounded-[26px] border border-white/8 bg-[var(--th-card,#111118)] p-6 text-white">
            <motion.div
                key={data?.date ?? "empty"}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
            >
                {selectedDate === null && (
                    <div className="flex min-h-[500px] flex-col items-center justify-center text-center">
                        <span className="grid size-14 place-items-center rounded-2xl border border-blue-400/20 bg-blue-400/10 text-blue-300">
                            <CalendarSearch className="size-6" />
                        </span>
                        <h2 className="mt-5 text-xl font-semibold text-white">Choose a day</h2>
                        <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                            Select a date from the calendar to review its XP, focus sessions, and daily commitments.
                        </p>
                    </div>
                )}

                {loading && selectedDate && (
                    <div className="animate-pulse">
                        <div className="h-7 w-48 rounded-lg bg-white/10" />
                        <div className="mt-5 grid grid-cols-3 gap-2">
                            {[0, 1, 2].map((item) => <div key={item} className="h-20 rounded-xl bg-white/5" />)}
                        </div>
                        <div className="mt-8 h-44 rounded-2xl bg-white/4" />
                    </div>
                )}

                {error && <p className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-300">{error}</p>}
                {data && !loading && !error && (
                    <>
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300/70">Day review</p>
                            <h2 className="mt-2 text-2xl font-semibold text-white">{formattedDate}</h2>
                        </div>

                        <div className="mt-5 grid grid-cols-3 gap-2">
                            {[
                                { label: "XP", value: data.totals.xp.toLocaleString(), icon: Zap, color: "text-violet-300 bg-violet-400/10" },
                                { label: "Focus", value: `${(data.totals.seconds / 3600).toFixed(1)}h`, icon: Clock3, color: "text-blue-300 bg-blue-400/10" },
                                { label: "Sessions", value: data.totals.sessions, icon: Timer, color: "text-cyan-300 bg-cyan-400/10" },
                            ].map(({ label, value, icon: Icon, color }) => (
                                <div key={label} className="rounded-xl border border-white/7 bg-white/2.5 p-3">
                                    <span className={cn("grid size-7 place-items-center rounded-lg", color)}>
                                        <Icon className="size-3.5" />
                                    </span>
                                    <p className="mt-3 text-lg font-semibold tabular-nums text-white">{value}</p>
                                    <p className="text-[10px] uppercase text-slate-600">{label}</p>
                                </div>
                            ))}
                        </div>

                        <section className="mt-7">
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Daily commitments</h3>
                                <span className="text-xs text-slate-700">{data.dailies.length}</span>
                            </div>
                            {data.dailies.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-white/8 px-4 py-6 text-center text-sm text-slate-600">
                                    No daily commitments for this day.
                                </p>
                            ) : (
                                data.dailies.map((daily) => {
                                    let target = `${daily.progress}`;
                                    if (daily.minimum !== null) {
                                        target = `${daily.progress} / ${daily.minimum}`;
                                    }

                                    if (daily.unit !== null) {
                                        target = `${target} ${daily.unit}`;
                                    }

                                    const StatusIcon = daily.done
                                        ? CheckCircle2
                                        : !daily.promised
                                            ? CircleMinus
                                            : XCircle;

                                    return (
                                        <div key={daily.milestoneId} className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/2.5 p-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <StatusIcon className={cn(
                                                    "size-4 shrink-0",
                                                    daily.done ? "text-emerald-300" : !daily.promised ? "text-amber-300" : "text-rose-300",
                                                )} />
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-medium text-slate-200">{daily.title}</p>
                                                    <p className="truncate text-xs text-slate-600">{daily.subjectTitle}</p>
                                                </div>
                                            </div>
                                            <span className="shrink-0 text-xs tabular-nums text-slate-400">
                                                {target}
                                            </span>
                                        </div>
                                    );
                                })
                            )}
                        </section>

                        <section className="mt-7">
                            <div className="mb-3 flex items-center justify-between">
                                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Focus by subject</h3>
                                <span className="text-xs text-slate-700">{data.subjects.length}</span>
                            </div>
                            {data.subjects.length === 0 ? (
                                <p className="rounded-xl border border-dashed border-white/8 px-4 py-6 text-center text-sm text-slate-600">
                                    No focus sessions recorded.
                                </p>
                            ) : (
                                data.subjects.map((subject) => (
                                    <div key={subject.subjectId} className="mb-2 flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/2.5 p-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-400/10 text-blue-300">
                                                <Focus className="size-3.5" />
                                            </span>
                                            <span className="truncate text-sm font-medium text-slate-200">{subject.title}</span>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            {subject.completed && (
                                                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-400/10 px-1.5 py-1 text-[10px] font-medium text-emerald-300">
                                                    <Check className="size-2.5" /> Done
                                                </span>
                                            )}
                                            <span className="text-xs tabular-nums text-slate-400">{Math.floor(subject.seconds / 60)} min</span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </section>
                    </>
                )
                }
            </motion.div>
        </main>
    )
}
