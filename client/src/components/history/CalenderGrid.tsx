import { leadingBlanks } from "@/lib/history/date";
import { CalendarDay, DayLevel } from "@/types/history";
import { motion, useReducedMotion } from "framer-motion";



type Props = {
    month: string;
    days: CalendarDay[];
    selectedDate: string | null;
    onSelect: (date: string) => void;
    isToday: string;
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

export default function CalendarGrid({ month, days, selectedDate, onSelect, isToday }: Props) {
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
                    const isSelected = day.date === selectedDate;
                    const isCurrentDay = day.date === isToday;
                    return (
                        <motion.button
                            type="button"
                            onClick={() => onSelect(day.date)}
                            key={day.date}
                            initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.22, delay: index * 0.02, ease: "easeOut" }}
                            aria-pressed={isSelected}
                            className={`flex h-16 items-center justify-center rounded-xl border cursor-pointer ${isCurrentDay ? "ring-2 ring-amber-400" : ""} ${LEVEL_STYLES[day.level]} ${isSelected ? "outline-2 outline-white/70 outline-offset-2" : ""}  `}>
                            <span className="font-semibold">{Number(day.date.slice(8))}</span>
                        </motion.button>
                    )
                }
                )}
            </div>
            <motion.div
                initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
            >
                {/* Iterate over keys & values */}
            </motion.div>
        </div>
    )
}


