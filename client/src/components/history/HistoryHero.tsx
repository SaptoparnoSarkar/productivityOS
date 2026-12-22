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

    if (loading) {
        return (
            <main className="mx-auto w-full max-w-7xl px-6 py-8">
                <div className="animate-pulse rounded-[30px] border border-white/[0.07] bg-white/2.5] p-9">
                    <div className="h-3 w-28 rounded-full bg-white/10" />
                    <div className="mt-5 h-12 w-2/5 rounded-xl bg-white/10" />
                    <div className="mt-4 h-4 w-1/2 rounded-full bg-white/[0.07]" />
                    <div className="mt-10 grid gap-3 sm:grid-cols-3">
                        {[0, 1, 2].map((item) => (
                            <div key={item} className="h-24 rounded-2xl bg-white/5" />
                        ))}
                    </div>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="mx-auto grid min-h-[60vh] w-full max-w-7xl place-items-center px-6 py-8">
                <div className="max-w-md rounded-2xl border border-red-400/20 bg-red-400/[0.07] p-6 text-center">
                    <p className="font-semibold text-red-300">Stats could not be loaded</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
                </div>
            </main>
        );
    }


    return (
        <main className="mx-auto w-full max-w-7xl px-6 py-8">

            <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] p-7 shadow-2xl shadow-black/20 sm:p-9">
                <div aria-hidden="true" className="absolute -right-24 -top-36 size-96 rounded-full bg-blue-500/12 blur-3xl" />
                <div aria-hidden="true" className="absolute -left-24 bottom-0 size-72 rounded-full bg-violet-500/10 blur-3xl" />
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_38%)]" />

                <div className="relative">
                    <div className="mb-5 grid size-12 place-items-center rounded-2xl border border-blue-400/20 bg-blue-400/10 text-blue-300">
                        <CalendarDays className="size-5" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-300/80">
                        Progress archive
                    </p>
                    <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                        Look back with clarity.
                    </h1>
                    <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
                        Review the days you showed up, understand where your time went, and use the pattern to shape what comes next.
                    </p>
                </div>
            </section>

            <section className="flex flex-col gap-4 mt-8 rounded-2xl border border-white/8 bg-white/2.5 p-4 sm:flex-row sm:items-center sm:justify-between">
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

