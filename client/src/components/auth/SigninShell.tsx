'use client';
import { motion, useReducedMotion } from "framer-motion";
import {
    Check,
    Flame,
    Orbit,
    Sparkles,
    Zap,
} from "lucide-react";

const consistencyDays = [
    0, 1, 2, 3, 1, 0, 2, 3, 2, 1,
    3, 3, 0, 1, 2, 3, 2, 0, 1, 3,
    2, 3, 3, 1, 0, 2, 3, 2, 3, 1,
];

type SigninShellProps = {
    children: React.ReactNode;
};

export function SigninShell({ children }: SigninShellProps) {
    const reduceMotion = useReducedMotion();
    return (
        <main className="relative isolate min-h-screen overflow-hidden bg-[#08070d] text-white">
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -left-72 -top-60 size-192 rounded-full bg-violet-700/20 blur-[150px]" />
                <div className="absolute -bottom-72 -right-72 size-168 rounded-full bg-fuchsia-900/10 blur-[150px]" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:linear-gradient(to_right,black,transparent_78%)]" />
            </div>

            <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
                <div
                    className="flex items-center gap-2.5"
                    aria-label="ProductivityOS home"
                >
                    <span className="grid size-8 place-items-center rounded-lg bg-violet-500 shadow-[0_0_24px_rgba(139,92,246,0.35)]">
                        <Orbit className="size-4" />
                    </span>
                    <span className="text-sm font-semibold tracking-tight">
                        Productivity<span className="text-violet-300">OS</span>
                    </span>
                </div>
            </header>

            <div className="mx-auto grid min-h-screen w-full max-w-[1480px] lg:grid-cols-[1.08fr_0.92fr]">
                <section className="relative hidden min-h-screen flex-col justify-center px-10 pb-16 pt-28 lg:flex xl:px-20">
                    <div className="max-w-xl">
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
                            <span className="h-px w-8 bg-violet-400/60" />
                            Welcome back
                        </div>
                        <h1 className="mt-7 text-5xl font-semibold leading-[1.02] tracking-[-0.05em] xl:text-6xl">
                            Pick up where your
                            <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-200 to-white bg-clip-text text-transparent">
                                momentum left off.
                            </span>
                        </h1>
                        <p className="mt-6 max-w-lg text-base leading-7 text-white/45">
                            Your goals, focus sessions, streaks, and wins are ready. One sign
                            in puts your whole system back in motion.
                        </p>

                        <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs text-white/45">
                            {[
                                "Your progress, in one place",
                                "Built for daily consistency",
                            ].map((item) => (
                                <span key={item} className="flex items-center gap-2">
                                    <span className="grid size-4 place-items-center rounded-full bg-violet-400/10 text-violet-300">
                                        <Check className="size-2.5" strokeWidth={3} />
                                    </span>
                                    {item}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="mt-12 grid max-w-xl grid-cols-[1.35fr_0.65fr] gap-3">
                        <div className="rounded-2xl border border-white/8 bg-white/[0.035] p-5 backdrop-blur-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs font-medium text-white/75">
                                        Monthly consistency
                                    </p>
                                    <p className="mt-1 text-[10px] text-white/30">Last 30 days</p>
                                </div>
                                <span className="text-xs font-medium text-emerald-300">
                                    23 active
                                </span>
                            </div>
                            <div className="mt-5 grid grid-cols-10 gap-1.5">
                                {consistencyDays.map((level, index) => (
                                    <motion.div
                                        key={index}
                                        initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.4, delay: 0.25 + index * 0.025 }}
                                        className={`aspect-square rounded-[3px] border ${level === 0
                                            ? "border-white/4 bg-white/6"
                                            : level === 1
                                                ? "border-emerald-800/40 bg-emerald-900/70"
                                                : level === 2
                                                    ? "border-emerald-600/40 bg-emerald-600/80"
                                                    : "border-emerald-300/40 bg-emerald-400"
                                            }`}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="relative overflow-hidden rounded-2xl border border-violet-300/10 bg-violet-500/8 p-5">
                            <Sparkles className="size-4 text-violet-300" />
                            <p className="mt-5 text-3xl font-semibold tracking-tight">2,480</p>
                            <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-white/30">
                                Total XP
                            </p>
                            <div className="mt-5 flex items-center gap-2 border-t border-white/[0.07] pt-3 text-[10px] text-white/40">
                                <Flame className="size-3.5 text-orange-300" />
                                12 day streak
                            </div>
                            <Zap className="absolute -bottom-5 -right-4 size-20 rotate-12 text-violet-300/4" />
                        </div>
                    </div>

                    <p className="absolute bottom-8 text-[11px] text-white/20">
                        Build deliberately. Progress consistently.
                    </p>
                </section>

                <section className="flex min-h-screen items-center justify-center px-5 pb-10 pt-24 sm:px-8 lg:border-l lg:border-white/6  lg:px-12">
                    <div className="signin-card w-full max-w-[460px] rounded-[24px] border border-white/9 bg-[#111019]/80 p-6 sm:p-9">
                        {children}
                    </div>
                </section>
            </div>
        </main>
    );
}