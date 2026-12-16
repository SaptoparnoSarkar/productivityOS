import HistoryHero from "@/components/history/HistoryHero";
import { CalendarDays } from "lucide-react";
import { Suspense } from "react";

export default function HistoryPage() {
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

            <Suspense
                fallback={<div className="mt-8 h-96 animate-pulse rounded-[26px] border border-white/[0.07] bg-white/2.5" />}
            >
                <HistoryHero />
            </Suspense>
        </main>
    );
}
