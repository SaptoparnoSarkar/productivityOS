'use client';

import { fetchCalendar } from "@/lib/api/history";
import { isFutureDay, monthLabel, shiftMonth, todayKey } from "@/lib/history/date";
import { dayQuerySchema, monthQuerySchema } from "@/schemas/history.schema";
import { CalendarHistory } from "@/types/history";
import { CalendarDays, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import MonthSummary from "./MonthSummary";
import CalendarGrid from "./CalendarGrid";
import DayPanel from "./DayPanel";


export default function HistoryHero() {
    const router = useRouter();
    const searchParams = useSearchParams();

    //Get's the month date
    const currentMonth = todayKey().slice(0, 7);
    console.log(currentMonth);
    const todayDate = todayKey();

    const [data, setData] = useState<CalendarHistory | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");

    //Read the URL parameters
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

    function goToCurrentMonth() {
        router.push(`/dashboard/history?month=${currentMonth}`)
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
        <main className="mt-8 w-full">

            <section className="flex flex-col gap-4 rounded-2xl border border-white/8 bg-white/2.5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-blue-400/10 text-blue-300">
                        <CalendarDays className="size-4" />
                    </span>
                    <div>
                        <p className="text-xs uppercase tracking-[0.14em] text-slate-600">Viewing month</p>
                        <p className="mt-0.5 text-lg font-semibold text-white">{monthLabel(month)}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {!isCurrentMonth && (
                        <button
                            type="button"
                            onClick={goToCurrentMonth}
                            className="mr-1 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/8 px-3 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
                        >
                            <RotateCcw className="size-3.5" />
                            Current month
                        </button>
                    )}
                    <button type="button" onClick={() => goToMonth(-1)} aria-label="Previous month" className="grid size-10 cursor-pointer place-items-center rounded-xl border border-white/8 bg-white/3 text-slate-400 transition hover:bg-white/[0.07] hover:text-white">
                        <ChevronLeft className="size-4" />
                    </button>
                    <button type="button" onClick={() => goToMonth(+1)} disabled={isCurrentMonth} aria-label="Next month" className="grid size-10 cursor-pointer place-items-center rounded-xl border border-white/8 bg-white/3 text-slate-400 transition hover:bg-white/[0.07] hover:text-white disabled:cursor-not-allowed disabled:opacity-30">
                        <ChevronRight className="size-4" />
                    </button>
                </div>
            </section>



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

