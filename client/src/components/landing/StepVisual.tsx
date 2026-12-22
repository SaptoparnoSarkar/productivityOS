import { Check, Flame, Pause, Target } from "lucide-react";

function Checklist({ label, items, done }: { label: string; items: string[]; done: number }) {
    return (
        <>
            <p className="text-xs text-white/40">{label}</p>
            <ul className="mt-5 space-y-3">
                {items.map((item, i) => (
                    <li key={item} className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.035] px-4 py-3 text-sm">
                        <span className={`grid size-5 place-items-center rounded-md border ${i < done ? "border-violet-400 bg-violet-500" : "border-white/15"}`}>
                            {i < done && <Check className="size-3" />}
                        </span>
                        <span className={i < done ? "text-white/40 line-through" : "text-white/75"}>{item}</span>
                    </li>
                ))}
            </ul>
        </>
    );
}

const visuals = [
    <>
        <div className="flex items-center gap-2 text-violet-300">
            <Target className="size-4" />
            <span className="text-xs">Learn full-stack development</span>
        </div>
        <Checklist label="Milestones" done={1} items={["Ship a landing page", "Build a REST API", "Deploy a full app"]} />
    </>,
    <Checklist key="plan" label="Today" done={2} items={["Read the auth docs", "Write the login route", "Test the refresh token"]} />,
    <div key="work" className="text-center">
        <p className="text-xs text-white/40">Deep work session</p>
        <div className="mx-auto mt-6 grid size-44 place-items-center rounded-full border-4 border-violet-400/40 shadow-[0_0_48px_rgba(139,92,246,0.25)]">
            <span className="font-mono text-4xl text-white">24:59</span>
        </div>
        <span className="mt-6 inline-flex items-center gap-2 rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold">
            <Pause className="size-3.5" /> Pause
        </span>
    </div>,
    <div key="level">
        <div className="flex items-center justify-between">
            <span className="text-sm text-white/75">Level 7</span>
            <span className="text-xs text-violet-300">+120 XP</span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/8">
            <div className="h-full w-4/5 rounded-full bg-linear-to-r from-violet-500 to-fuchsia-400" />
        </div>
        <div className="mt-8 flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.035] p-4">
            <span className="grid size-11 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
                <Flame className="size-5" />
            </span>
            <div>
                <p className="text-sm font-medium text-white">12 day streak</p>
                <p className="mt-1 text-xs text-white/40">Come back tomorrow to keep it going</p>
            </div>
        </div>
    </div>,
];

export function StepVisual({ index }: { index: number }) {
    return (
        <div aria-hidden className="rounded-3xl border border-violet-300/15 bg-white/[0.025] p-6 sm:p-8">
            {visuals[index]}
        </div>
    );
}
