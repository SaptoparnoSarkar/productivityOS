"use client";

import { fetchDay } from "@/lib/api/history";
import { DayHistory } from "@/types/history";
import { useEffect, useState } from "react";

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

    return (
        <div className="border border-slate-700 bg-white/5 rounded-2xl p-6 text-white">
            {selectedDate === null && <p>Pick a day to see the details.</p>}
            {loading && <p>Loading...</p>}
            {error && <p className="text-rose-400">{error}</p>}
            {data && !loading && !error && <p>{data.date} and {data.totals.xp} XP</p>}
        </div>
    )

}

