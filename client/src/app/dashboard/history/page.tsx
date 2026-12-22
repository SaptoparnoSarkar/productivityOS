import HistoryHero from "@/components/history/HistoryHero";
import { CalendarDays } from "lucide-react";
import { Suspense } from "react";

export default function HistoryPage() {
    return (
        <main >

            <Suspense
                fallback={<div className="mt-8 h-96 animate-pulse rounded-[26px] border border-white/[0.07] bg-white/2.5" />}
            >
                <HistoryHero />
            </Suspense>
        </main>
    );
}
