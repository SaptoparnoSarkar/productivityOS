import { leadingBlanks } from "@/lib/history/date";
import { CalendarDay } from "@/types/history";


type Props = {
    month: string;
    days: CalendarDay[];
}


const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarGrid({ month, days }: Props) {
    //How many blanks come first
    const blanks = leadingBlanks(month);

    return (
        <div className="border border-slate-700 bg-white/5 rounded-2xl p-6">
            <div className="grid grid-cols-7 gap-2">
                {WEEKDAYS.map((day) => (
                    <div key={day} className="text-center text-xm text-slate-400">

                    </div>
                ))}
            </div>
        </div>
    )
}