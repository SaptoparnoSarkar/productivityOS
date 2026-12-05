'use client';

import { getCounter, incrementCounter, updateCounter } from "@/lib/api/counters";
import { cn } from "@/lib/utils";
import { Counter } from "@/types/counter";
import { Minus, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { motion } from "framer-motion";

type Props = {
    milestoneId: number;
}

export default function CounterDisplay({ milestoneId }: Props) {

    const [counter, setCounter] = useState<Counter | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string>('')
    const [inputError, setInputError] = useState<string>('')

    // Editing Values in the Counter
    const [isEditing, setIsEditing] = useState(false)
    const [targetInput, setTargetInput] = useState<number>(1);
    const [unitInput, setUnitInput] = useState<string>('');



    const loadCounter = useCallback(async () => {
        try {
            const data = await getCounter(milestoneId);
            setCounter(data);
        } catch (error) {
            setError(error instanceof Error ? error.message : 'Failed to load counter');
        } finally {
            setLoading(false);
        }
    }, [milestoneId])

    useEffect(() => {
        loadCounter()
    }, [loadCounter]);

    async function handleIncrement() {
        if (!counter) return;
        try {
            await incrementCounter(milestoneId, { delta: 1 })
            await loadCounter();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to update counter')
        }
    }

    async function handleDecrement() {
        if (!counter) return;
        try {
            await incrementCounter(milestoneId, { delta: -1 })
            await loadCounter()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to update counter')
        }
    }


    async function handleSave() {
        try {
            await updateCounter(milestoneId, { target_value: targetInput, unit: unitInput })
            setIsEditing(false)
            setInputError('')
            await loadCounter()
        } catch (error) {
            setInputError(error instanceof Error ? error.message : 'Failed to edit counter')
        }
    }



    const progressPercent = counter?.target_value ? (
        Math.min(100, Math.round((counter.current_value / counter.target_value) * 100))
    ) : 0;

    if (loading) return <div>loading...</div>
    if (error) return <div className="form-error">{error}</div>
    if (!counter) return <div>No Counter Found</div>


    const done = counter.current_value >= counter.target_value;

    return (
        <section>
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Progress</p>
                    <div className="mt-3 flex items-baseline gap-3">
                        <span className="text-7xl font-semibold tabular-nums tracking-tight text-white">{counter.current_value}</span>
                        <span className="text-3xl font-medium tabular-nums text-slate-600">/ {counter.target_value}</span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">{counter.unit}</p>
                </div>

                <div className="flex flex-col items-end gap-3">
                    <span className={cn("rounded-full px-3 py-1 text-sm font-semibold tabular-nums", done ? "bg-emerald-400/10 text-emerald-300" : "bg-white/6 text-slate-300")}>
                        {done ? "Complete" : `${progressPercent}%`}
                    </span>
                    {!isEditing && (
                        <button type="button" onClick={() => { setTargetInput(counter.target_value); setUnitInput(counter.unit); setIsEditing(true) }} className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-slate-500 transition hover:text-white">
                            <Pencil className="size-3.5" /> Edit target
                        </button>
                    )}
                </div>
            </div>

            {isEditing && (
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/3 p-4">
                    <div className="grid gap-3 sm:grid-cols-[120px_1fr_auto_auto]">
                        <input type="number" min={1} max={1000} defaultValue={counter.target_value} aria-label="Target value" onChange={(e) => { setTargetInput(Number(e.target.value)) }} className="h-11 rounded-xl border border-white/10 bg-white/[0.035] px-3 text-white outline-none transition focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/10" />
                        <input type="text" defaultValue={counter.unit} aria-label="Unit" onChange={(e) => setUnitInput(e.target.value)} className="h-11 rounded-xl border border-white/10 bg-white/[0.035] px-3 text-white outline-none transition focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/10" />
                        <button type="button" onClick={handleSave} className="h-11 cursor-pointer rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white transition hover:bg-amber-400">Save</button>
                        <button type="button" onClick={() => setIsEditing(false)} className="h-11 cursor-pointer rounded-xl border border-white/10 bg-white/4 px-5 text-sm text-slate-300 transition hover:bg-white/8">Cancel</button>
                    </div>
                    {inputError && <p className="mt-3 text-sm text-red-400">{inputError}</p>}
                </div>
            )}

            <div className="mt-8 h-3 overflow-hidden rounded-full bg-white/[0.07]">
                <motion.div
                    className={cn("h-full rounded-full", done ? "bg-gradient-to-r from-emerald-500 to-emerald-300" : "bg-gradient-to-r from-amber-500 to-violet-400")}
                    initial={false}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                />
            </div>

            <div className="mt-8 flex items-center gap-3">
                <button type="button" onClick={handleDecrement} disabled={counter.current_value <= 0} aria-label="Decrease by one" className="grid size-12 cursor-pointer place-items-center rounded-xl border border-white/10 bg-white/4] text-slate-200 transition hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-40">
                    <Minus className="size-5" />
                </button>
                <button type="button" onClick={handleIncrement} disabled={counter.current_value >= counter.target_value} className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 text-sm font-semibold text-white shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 sm:flex-none sm:px-10">
                    <Plus className="size-5" /> Add one
                </button>
            </div>
        </section>
    )
}

