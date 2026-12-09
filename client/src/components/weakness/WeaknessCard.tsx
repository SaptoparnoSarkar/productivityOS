'use client';
import { deleteWeakness, resolveWeakness } from "@/lib/api/weakness";
import { cn } from "@/lib/utils";
import { Subject } from "@/types/subject";
import { Weakness } from "@/types/weakness";
import { useReducedMotion, motion } from "framer-motion";
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, CircleAlert, Pencil, Trash } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

type Props = {
    items: Weakness;
    subjects: Subject[];
    onChange: () => void;
}


export default function WeaknessCard({ items, subjects, onChange }: Props) {

    async function handleResolve(weaknessId: number) {
        try {
            await resolveWeakness(weaknessId);
            toast.success("Weakness resolved successfully");
            onChange();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Something went wrong");
        }
    }

    async function handleDelete(weaknessId: number) {
        const isConfirmed = window.confirm("Are you sure you want to delete this weakness?");
        if (!isConfirmed) return;
        try {
            await deleteWeakness(weaknessId);
            toast.success("Weakness deleted successfully");
            onChange();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Something went wrong");
        }
    }

    const isResolved = items.status === "resolved";
    const subjectName = items.subject_id ? subjects.find((subject) => subject.id === items.subject_id)?.title ?? "Unknown Subject" : "No Subject";
    const reduceMotion = useReducedMotion();


    return (
        <div>
            <motion.article
                initial={reduceMotion ? false : { opacity: 0, translateY: 20 }}
                animate={{ opacity: 1, translateY: 0 }}
                className={cn('group relative flex min-h-80 flex-col overflow-hidden rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5',
                    isResolved ? "border-emerald-400/15 bg-emerald-400/3.5" : "border-white/8 bg-rose/2.5 hover:border-rose-400/20"
                )}>

                <div className={cn('absolute inset-x-0 top-8 h-px',
                    isResolved
                        ? "bg-linear-to-r from-transparent via-emerald-300/70 to-transparent"
                        : "bg-linear-to-r from-transparent via-rose-300/50 to-transparent"
                )} />

                <div className="flex items-start justify-between gap-3">
                    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                        isResolved ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"
                    )}>
                        {isResolved ? <CheckCircle2 className="size-3" /> : <CircleAlert className="size-3" />}
                        {isResolved ? "Resolved" : "Active"}
                    </span>

                    <div className="flex gap-1">
                        {!isResolved && (
                            <Link
                                aria-label="Edit Weakness"
                                href={`/dashboard/weakness/${items.id}/edit`}
                                className="grid size-8 place-items-center rounded-lg text-slate-600 transition hover:bg-white/6 hover:text-white"
                            >
                                <Pencil className="size-3.5" />
                            </Link>
                        )}
                        <button
                            type="button"
                            aria-label="Delete weakness"
                            className="grid size-8 cursor-pointer place-items-center rounded-lg text-slate-600 transition hover:bg-red-400/10 hover:text-red-300 "
                            onClick={() => handleDelete(items.id)}
                        >
                            <Trash className="size-3.5" />
                        </button>
                    </div>
                </div>

                <h3 className="mt-5 truncate text-2xl font-semibold tracking-tight text-white">{items.title}</h3>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/4 px-2.5 py-1.5">
                        <BookOpen className="size-3.5" />
                        {subjectName}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/4 px-2.5 py-1.5">
                        <CalendarDays className="size-3.5" />
                        {new Date(items.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                </div>

                <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                    {items.description || "No description yet. Open the journal to start documenting what you notice."}
                </p>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/5 pt-5">
                    <Link
                        href={`/dashboard/weakness/${items.id}`}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white"
                    >
                        Open Journal
                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                    {
                        !isResolved && (
                            <button
                                type="button"
                                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 text-xs text-emerald-300 font-semibold transition hover:bg-emerald-400/15"
                            >
                                Mark resolved
                            </button>
                        )
                    }
                </div>
            </motion.article>
        </div>
    );
}
