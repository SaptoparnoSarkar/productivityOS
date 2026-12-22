"use client";
import { useCallback, useEffect, useState } from "react";
import type { Weakness } from "@/types/weakness";
import { listWeaknesses } from "@/lib/api/weakness";
import { ArrowRight, CheckCircle2, CircleAlert, Layers3, Plus, Shield } from "lucide-react";
import WeaknessCard from "@/components/weakness/WeaknessCard";
import { Subject } from "@/types/subject";
import { listSubjects } from "@/lib/api/subjects";
import { GhostCard } from "@/components/weakness/GhostCard";
import { cn } from "@/lib/utils";
import EmptyState from "../ui/EmptyState";
import Link from "next/link";

const FILTERS = ["all", "active", "resolved"] as const;
type Filter = (typeof FILTERS)[number];

export default function WeaknessHero() {
    const [items, setItems] = useState<Weakness[]>([]);
    const [subjects, setSubjects] = useState<Subject[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");
    const [filter, setFilter] = useState<Filter>("all");

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const weakness = await listWeaknesses();
            const subject = await listSubjects();
            setSubjects(subject);
            setItems(weakness);
        } catch (error) {
            setError(
                error instanceof Error ? error.message : "Something went wrong.",
            );
        } finally {
            setLoading(false);
        }
    }, [])

    useEffect(() => {
        load();
    }, [load]);

    const visible = filter === "all" ? items : items.filter((item) => item.status === filter);
    const activeCount = items.filter((item) => item.status === "active").length;
    const resolvedCount = items.filter((item) => item.status === "resolved").length;
    const resolutionRate = items.length > 0 ? Math.round((resolvedCount / items.length) * 100) : 0;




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
                    <p className="font-semibold text-red-300">Weakness could not be loaded</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">{error}</p>
                </div>
            </main>
        );
    }

    return (
        <main className="mx-auto w-full max-w-7xl py-8 px-6">
            <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] p-7 shadow-2xl shadow-black/20 sm:p-9">
                <div aria-hidden="true" className="absolute -right-24 -top-36 size-96 rounded-full bg-rose-500/12 blur-3xl" />
                <div aria-hidden="true" className="absolute -left-24 bottom-0 size-72 rounded-full bg-violet-500/10 blur-3xl" />
                <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_38%)]" />

                <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <div className="mb-5 grid size-12 place-items-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-rose-300">
                            <Shield className="size-5" />
                        </div>
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-300/80">Self-awareness</p>
                        <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-white sm:text-6xl">
                            Turn friction into a plan.
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
                            Capture the habits, skills, and patterns that slow you down. Reflect honestly, experiment deliberately, and record what works.
                        </p>
                    </div>
                    <Link
                        href="/dashboard/weakness/new"
                        className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 text-sm font-semibold text-white shadow-lg shadow-rose-950/30 transition hover:-translate-y-0.5 hover:bg-rose-400"
                    >
                        <Plus className="size-4" />
                        Log a weakness
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                </div>

                <div className="relative mt-9 grid gap-3 sm:grid-cols-3">
                    {[
                        { label: "Total logged", value: items.length, icon: Layers3, color: "bg-violet-400/10 text-violet-300" },
                        { label: "Working on", value: activeCount, icon: CircleAlert, color: "bg-rose-400/10 text-rose-300" },
                        { label: "Resolved", value: resolvedCount, icon: CheckCircle2, color: "bg-emerald-400/10 text-emerald-300" },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/15 p-4">
                            <span className={cn("grid size-10 place-items-center rounded-xl", color)}>
                                <Icon className="size-4" />
                            </span>
                            <div>
                                <p className="text-xs uppercase tracking-[0.13em] text-slate-600">{label}</p>
                                <p className="mt-1 text-xl font-semibold tabular-nums text-white">{value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {items.length > 0 && (
                    <div className="relative mt-5">
                        <div className="mb-2 flex justify-between text-xs">
                            <span className="text-slate-600">Resolution rate</span>
                            <span className="font-semibold text-slate-400">{resolutionRate}%</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                            <div className="h-full rounded-full bg-linear-to-r from-rose-500 to-emerald-400" style={{ width: `${resolutionRate}%` }} />
                        </div>
                    </div>
                )}
            </section>

            {items.length === 0 ? (
                <div className="mt-8">
                    <EmptyState
                        icon={Shield}
                        eyebrow="Build self-awareness"
                        title="Name the obstacle. Then outgrow it."
                        description="Log a skill, habit, or topic that needs attention and turn it into a deliberate improvement plan."
                        actionLabel="Log your first weakness"
                        actionHref="/dashboard/weakness/new"
                        footnote="Awareness is the first move towards mastery."
                        shade="rose"
                    />
                </div>
            ) :
                <>
                    <section className="mb-5 mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-white">Improvement journal</h2>
                            <p className="mt-1 text-sm text-slate-500">Showing {visible.length} of {items.length} items</p>
                        </div>
                        <div>
                            {FILTERS.map((item) => {
                                const count = item === "all" ? items.length : item === "active" ? activeCount : resolvedCount;
                                return (
                                    <button
                                        key={item}
                                        onClick={() => setFilter(item)}
                                        className={cn('inline-flex cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition',
                                            filter === item ? "bg-white/9] text-white shadow-sm" : "text-slate-500 hover:text-slate-300"
                                        )}
                                    >
                                        {item === "all" ? "All" : item === "active" ? "Active" : "Resolved"}
                                        <span className={cn('rounded-md px-1.5 py-0.5 text-[10px]',
                                            filter === item ? "bg-rose-400/15" : "bg-white/5 text-slate-600"
                                        )}>
                                            {count}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>
                    </section>

                    {visible.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-white/10 bg-white/2 px-6 py-14 text-center">
                            <p className="font-medium text-slate-300">No {filter} weakness items</p>
                            <p className="mt-2 text-sm text-slate-600">Items will appear here when their status changes.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {visible.map((item) => (
                                <WeaknessCard
                                    key={item.id}
                                    items={item}
                                    subjects={subjects}
                                    onChange={load}
                                />
                            ))}
                            {(filter === "all" || filter === "active") && <GhostCard />}
                        </div>
                    )}
                </>
            }
        </main>
    )
}

