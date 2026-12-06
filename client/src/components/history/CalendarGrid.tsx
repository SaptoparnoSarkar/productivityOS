import { isFutureDay, leadingBlanks } from "@/lib/history/date";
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

export default function CalendarGrid({ month, days, selectedDate, onSelect, todayDate }: Props) {
    //How many blanks come first
    const blanks = leadingBlanks(month);
    const reduceMotion = useReducedMotion();


    return (
        <div className="border border-slate-700 bg-white/5 rounded-2xl p-6">
            <div className="grid grid-cols-7 gap-2">
                {WEEKDAYS.map((name) => (
                    <div key={name} className="text-center text-xs text-slate-400">
                        {name}
                    </div>
                ))}

                {Array.from({ length: blanks }).map((_, i) => (
                    <div key={i} />
                ))}

                {days.map((day, index) => {
                    console.log(day.level)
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
                            className={`relative flex h-16 items-center justify-center rounded-xl border cursor-pointer disabled:opacity-40 disabled:cursor-default ${LEVEL_STYLES[day.level]} ${isSelected ? "outline-2 outline-white/70 outline-offset-2" : ""}  `}>
                            <span className="font-semibold">{Number(day.date.slice(8))}</span>
                            {isCurrentDay && (
                                <span className="absolute bottom-2 h-1.5 w-1.5 rounded-full bg-red-500" />

                            )}

                        </motion.button>
                    )
                }
                )}
            </div>
            <div className="flex gap-6 mt-7">
                {Object.entries(LEVEL_STYLES).map(([level, style]) => (
                    <div key={level} className="flex gap-3 items-center">
                        <div className={`p-2 w-4 h-4 rounded-sm ${style} `} />
                        <p className="text-md text-slate-400 capitalize">{level === "gold" ? "Gold(3+ day streak)" : level}</p>
                    </div>
                ))}
            </div>
        </div>
    )
}