import { isFutureDay, leadingBlanks } from "@/lib/history/date";
import { cn } from "@/lib/utils";
import { CalendarDay, DayLevel } from "@/types/history";
import { motion, useReducedMotion } from "framer-motion";

type Props = {
    month: string;
    days: CalendarDay[];
    selectedDate: string | null;
    onSelect: (date: string) => void;
    todayDate: string;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LEVEL_STYLES: Record<DayLevel, string> = {
    none: " border-slate-800 text-slate-300 bg-slate-800/20",
    empty: "border-slate-700 bg-zinc-800 text-slate-200",
    low: "border-transparent bg-green-500/25 text-white",
    mid: "bg-green-500/50 border-transparent text-white",
    full: "bg-green-500 border-transparent text-black",
    gold: "bg-yellow-400 border-transparent text-black"
}

const LEVEL_LABELS: Record<DayLevel, string> = {
    none: "No plan",
    empty: "No progress",
    low: "Started",
    mid: "Progress",
    full: "Complete",
    gold: "Streak day",
};

export default function CalendarGrid({ month, days, selectedDate, onSelect, todayDate }: Props) {
    //How many blanks come first
    const blanks = leadingBlanks(month);
    const reduceMotion = useReducedMotion();


    return (
        <section className="rounded-[26px] border border-white/[0.08] bg-[var(--th-card,#111118)] p-5 sm:p-6">
            <div className="mb-6">
                <h2 className="text-lg font-semibold text-white">Consistency calendar</h2>
                <p className="mt-1 text-sm text-slate-500">Select any past day to inspect its work and focus time.</p>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {WEEKDAYS.map((name) => (
                    <div key={name} className="pb-2 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600 sm:text-xs">
                        {name}
                    </div>
                ))}

                {Array.from({ length: blanks }).map((_, i) => (
                    <div key={i} />
                ))}

                {days.map((day, index) => {
                    const isSelected = day.date === selectedDate;
                    const isCurrentDay = day.date === todayDate;
                    const isDisabled = isFutureDay(day.date, todayDate);
                    return (
                        <motion.button
                            type="button"
                            onClick={() => onSelect(day.date)}
                            key={day.date}
                            initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.22, delay: index * 0.02, ease: "easeOut" }}
                            aria-current={isCurrentDay ? "date" : undefined}
                            disabled={isDisabled}
                            title={`${day.date}: ${LEVEL_LABELS[day.level]}`}
                            className={cn(
                                "relative flex h-14 cursor-pointer flex-col items-center justify-center rounded-lg border transition hover:-translate-y-0.5 hover:border-white/25 disabled:cursor-default disabled:opacity-25 disabled:hover:translate-y-0 sm:h-20 sm:rounded-xl",
                                LEVEL_STYLES[day.level],
                                isSelected && "ring-2 ring-blue-300 ring-offset-2 ring-offset-[var(--th-card,#111118)]",
                            )}>
                            <span className="font-semibold tabular-nums">{Number(day.date.slice(8))}</span>
                            {day.promised > 0 && (
                                <span className="mt-1 hidden text-[9px] font-medium opacity-70 sm:block">
                                    {day.done}/{day.promised}
                                </span>
                            )}
                            {isCurrentDay && (
                                <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-blue-300 sm:bottom-2" />
                            )}
                        </motion.button>
                    )
                }
                )}
            </div>

            <div className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/[0.06] pt-5">
                {(Object.keys(LEVEL_STYLES) as DayLevel[]).map((level) => (
                    <div key={level} className="flex items-center gap-2">
                        <span className={cn("size-2.5 rounded-sm border", LEVEL_STYLES[level])} />
                        <p className="text-xs text-slate-600">{LEVEL_LABELS[level]}</p>
                    </div>
                ))}
            </div>
        </section>
    )
}