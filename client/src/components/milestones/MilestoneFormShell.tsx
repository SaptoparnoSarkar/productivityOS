import { useReducedMotion, motion } from "framer-motion";
import { Check, ChevronLeft, Flag, ListChecks, SlidersHorizontal, Sparkles, Target } from "lucide-react";
import { ReactNode } from "react";


type MilestoneFormShellProps = {
    step: 1 | 2;
    mode?: "create" | "edit";
    heading: string;
    description: string;
    onBack?: () => void;
    children: ReactNode;
};

const STEPS = [
    { number: 1, label: "Details", description: "Define the milestone", icon: Flag },
    { number: 2, label: "Setup", description: "Choose how to track it", icon: SlidersHorizontal },
] as const;

export function MilestoneFormShell({
    step,
    mode = "create",
    heading,
    description,
    onBack,
    children }: MilestoneFormShellProps) {

    const reducedMotion = useReducedMotion();
    const isEdit = mode === 'edit';

    return (
        <div className="relative isolate grid w-full max-w-6xl overflow-hidden rounded-4xl border border-white/10 bg-[var(--th-panel,#0d0d14)] shadow-[0_32px_100px_rgba(0,0,0,0.45)] lg:grid-cols-[0.85fr_1.15fr]">
            <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute -left-24 -top-28 -z-10 size-80 rounded-full bg-amber-500/15 blur-3xl"
                animate={reducedMotion ? undefined : { x: [0, 42, 14, 0], y: [0, 30, 72, 0], scale: [1, 1.12, 0.96, 1] }}
                transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }}
            />

            <aside className="relative flex min-h-170 flex-col justify-between overflow-hidden border-b border-white/10 bg-white/2.5 p-8 sm:p-10 lg:border-b-0 lg:border-r">
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(color-mix(in_srgb,var(--color-white)_2.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-white)_2.5%,transparent)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

                <div>
                    <div className="mb-8 grid size-12 place-items-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-300">
                        <Target className="size-5" />
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-300/80">
                        {isEdit ? "Milestone settings" : "Build a checkpoint"}
                    </p>
                    <h1 className="mt-4 max-w-md text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                        {isEdit ? "Keep the target useful." : "Make the next win measurable."}
                    </h1>
                    <p className="mt-5 max-w-md text-base leading-7 text-slate-400">
                        A strong milestone is specific enough to track and small enough to keep moving.
                    </p>
                </div>

                {isEdit ? (
                    <div className="mt-12 rounded-2xl border border-white/[0.07] bg-black/15 p-4">
                        <div className="flex items-center gap-3">
                            <span className="grid size-9 place-items-center rounded-xl bg-amber-400/10 text-amber-300">
                                <Sparkles className="size-4" />
                            </span>
                            <div>
                                <p className="text-sm font-medium text-slate-200">Keep it achievable</p>
                                <p className="mt-1 text-xs leading-5 text-slate-500">Goal changes take effect with the next weekly cycle.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <ol className="mt-12 space-y-3">
                        {STEPS.map(({ number, label, description: stepDescription, icon: Icon }) => {
                            const isCurrent = step === number;
                            const isDone = step > number;
                            return (
                                <li
                                    key={number}
                                    className={`flex items-center gap-3 rounded-2xl border p-3.5 transition ${isCurrent
                                        ? "border-amber-400/20 bg-amber-400/8"
                                        : "border-white/[0.07] bg-black/15"
                                        }`}
                                >
                                    <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${isDone
                                        ? "bg-emerald-400/10 text-emerald-300"
                                        : isCurrent
                                            ? "bg-amber-400/10 text-amber-300"
                                            : "bg-white/5 text-slate-600"
                                        }`}>
                                        {isDone ? <Check className="size-4" /> : <Icon className="size-4" />}
                                    </span>
                                    <div>
                                        <p className={`text-sm font-medium ${isCurrent ? "text-white" : "text-slate-400"}`}>
                                            {number}. {label}
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-400">{stepDescription}</p>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </aside>

            <div className="bg-[var(--th-panel,#12121a)]/90 p-6 sm:p-10 lg:p-12">
                {onBack && (
                    <button
                        type="button"
                        onClick={onBack}
                        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-white"
                    >
                        <ChevronLeft className="size-4" />
                        Back to details
                    </button>
                )}
                <div className="mb-9">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-medium text-slate-300">
                        <ListChecks className="size-3.5 text-amber-300" />
                        {isEdit ? "Edit milestone" : `Step ${step} of 2`}
                    </div>
                    <h2 className="text-3xl font-semibold tracking-tight text-white">{heading}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
                </div>
                {children}
            </div>
        </div>
    )
}