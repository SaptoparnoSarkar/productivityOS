'use client';

import { fetchCalendar } from "@/lib/api/history";
import { isFutureDay, monthLabel, shiftMonth, todayKey } from "@/lib/history/date";
import { dayQuerySchema, monthQuerySchema } from "@/schemas/history.schema";
import { CalendarHistory } from "@/types/history";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import MonthSummary from "./MonthSummary";
import CalendarGrid from "./CalenderGrid";
import DayPanel from "./DayPanel";


export default function HistoryHero() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Get's the month date
    const currentMonth = todayKey().slice(0, 7);
    const todayDate = todayKey();

    const [data, setData] = useState<CalendarHistory | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");

    // Read the URL parameters
    const urlMonth = searchParams.get("month");
    const urlDate = searchParams.get("date");

    //Check the URL with Schema
    const parsedMonth = monthQuerySchema.safeParse({ month: urlMonth })
    const parsedDate = dayQuerySchema.safeParse({ date: urlDate });

    //Determine the correct month and date to display
    const month = parsedMonth.success && parsedMonth.data.month <= currentMonth ? parsedMonth.data.month : currentMonth;
    const selectedDate = parsedDate.success && parsedDate.data.date.startsWith(month) && !isFutureDay(parsedDate.data.date, todayDate) ? parsedDate.data.date : null

    // To disable viewing future months
    const isCurrentMonth = month === currentMonth;

    // To prevent showing wrong numbers/old data under a new month if server not reachable/
    const isRightMonth = month === data?.month;


    function goToMonth(delta: number) {
        const newMonth = shiftMonth(month, delta);
        router.push(`/dashboard/history?month=${newMonth}`)
    }

    function selectDate(date: string) {
        router.push(`/dashboard/history?month=${month}&date=${date}`)
    }

    useEffect(() => {
        let ignore = false;
        setLoading(true);
        async function load() {
            setError("");
            try {
                const calendar = await fetchCalendar({ month: month });
                if (!ignore) setData(calendar)
            } catch (error) {
                if (!ignore) setError(error instanceof Error ? error.message : "Something went wrong")
            } finally {
                if (!ignore) setLoading(false);
            }
        }
        load();
        return () => { ignore = true };
    }, [month])

    return (
        <main className="w-full lg:max-w-525 mx-auto">
            <div className="flex items-center justify-end gap-3 mt-4 text-white">
                <button type="button" onClick={() => goToMonth(-1)} aria-label="Previous month" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-white/5 text-white cursor-pointer disabled:cursor-not-allowed disabled:text-slate-600">
                    <ChevronLeft />
                </button>
                <span>{monthLabel(month)}</span>
                <button type="button" onClick={() => goToMonth(+1)} disabled={isCurrentMonth} aria-label="Next month" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-white/5 text-white cursor-pointer disabled:cursor-not-allowed disabled:text-slate-600">
                    <ChevronRight />
                </button>
            </div>
            {loading && <p className="text-slate-400">Loading...</p>}
            {error && <p className="text-red-500">{error}</p>}
            {isRightMonth && data && !loading && (
                <div className="mt-6 flex flex-col gap-6">
                    <MonthSummary summary={data.summary} />
                    <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
                        <CalendarGrid month={month} days={data.days} selectedDate={selectedDate} onSelect={selectDate} todayDate={todayDate} />
                        <DayPanel selectedDate={selectedDate} />
                    </div>
                </div>
            )}
        </main>
    )
}

