"use client";

import { fetchDay } from "@/lib/api/history";
import { DayHistory } from "@/types/history";
import { formatDate, parseISO } from "date-fns";
import { Dot } from "lucide-react";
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

    const formattedDate = data?.date ? formatDate(parseISO(data.date), "eeee,d MMM") : '';
    const reduceMotion = useReducedMotion();

    return (
        <div className="border border-slate-700 bg-white/5 rounded-2xl p-6 text-white">
            <motion.div
                key={data?.date ?? "empty"}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
            >
                <h1 className="text-3xl">{formattedDate}</h1>
                <span className="text-sm text-slate-300 flex items-center">
                    <p>{data?.totals.xp ? data.totals.xp : 0} XP</p>
                    <Dot size={20} />
                    <p>{data?.totals.seconds ? (data?.totals.seconds / 3600).toFixed(1) : 0}  hr</p>
                    <Dot size={20} />
                    <p>{data?.totals.sessions} sessions</p>
                </span>

                {selectedDate === null && <p>Pick a day to see the details.</p>}
                {loading && <p>Loading...</p>}
                {error && <p className="text-rose-400">{error}</p>}
                {data && !loading && !error && (
                    <>
                        <div className="mt-6">
                            <h2 className="text-xs  text-slate-500 mb-2">DAILIES</h2>

                            {data.dailies.length === 0 ? (
                                <p>No dailies for this day.</p>
                            ) : (
                                data.dailies.map((daily) => {

                                    let target = `${daily.progress}`;
                                    if (daily.minimum !== null) {
                                        target = `${daily.progress} / ${daily.minimum}`;
                                    }

                                    if (daily.unit !== null) {
                                        target = `${target} ${daily.unit}`;
                                    }

                                    return (
                                        <div key={daily.milestoneId} className="flex mt-4 justify-between py-2 text-sm border border-slate-700 rounded-2xl bg-white/5 p-4 ">
                                            <span className={daily.done ? "text-green-400" : !daily.promised ? "text-yellow-400" : "text-slate-400"}>
                                                {daily.done ? "✓" : !daily.promised ? "-" : "✕"} {daily.title}
                                            </span>
                                            <span className="text-slate-300">
                                                {target}
                                            </span>
                                        </div>
                                    );
                                })
                            )}

                        </div>
                        <div className="mt-6">
                            <h2 className="text-xs  text-slate-500 mt-6 mb-2">
                                SUBJECTS
                            </h2>

                            {data.subjects.length === 0 ? (
                                <p className="text-md">No focus sessions.</p>
                            ) : (
                                data.subjects.map((subject) => (
                                    <div key={subject.subjectId} className="flex justify-between p-2 py-3 bg-gray-400/20 rounded-2xl text-md">
                                        <span>{subject.title}</span>
                                        <span>{Math.floor(subject.seconds / 60)} min</span>
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                )

                }
            </motion.div>
        </div>
    )
}

