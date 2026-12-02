'use client';

import { monthLabel, shiftMonth, todayKey } from "@/lib/history/date";
import { monthQuerySchema } from "@/schemas/history.schema";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";


export default function HistoryHero() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentMonth = todayKey().slice(0, 7);

    // Read the URL
    const urlMonth = searchParams.get("month");
    const parsedMonth = monthQuerySchema.safeParse({ month: urlMonth })

    const month = parsedMonth.success ? parsedMonth.data.month : currentMonth;
    const isCurrentMonth = month === currentMonth;

    function goToMonth(delta: number) {
        const newMonth = shiftMonth(month, delta);
        router.push(`/dashboard/history?month=${newMonth}`)
    }

    return (
        <div className="flex items-center justify-end gap-3 mt-4 text-white">
            <button type="button" onClick={() => goToMonth(-1)} aria-label="Previous month" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-white/5 text-white cursor-pointer disabled:cursor-not-allowed disabled:text-slate-600">
                <ChevronLeft />
            </button>
            <span>{monthLabel(month)}</span>
            <button type="button" onClick={() => goToMonth(+1)} disabled={isCurrentMonth} aria-label="Next month" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-white/5 text-white cursor-pointer disabled:cursor-not-allowed disabled:text-slate-600">
                <ChevronRight />
            </button>
        </div>
    )


}

