import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, CheckCircle2, Clock, Clock3, Flame, LayoutDashboard, Orbit, Target, Zap } from "lucide-react";


const consistencyDays = [
    0, 1, 2, 3, 1, 0, 2, 3, 2, 1,
    3, 3, 0, 1, 2, 3, 2, 0, 1, 3,
    2, 3, 3, 1, 0, 2, 3, 2, 3, 1,
];

const dashboardWidgets = [
    ["Today's Xp", "250", Zap, "text-violet-300"],
    ["Dailies Completed", "3", CheckCircle2, "text-cyan-300"],
    ["Total Subjects", "5", BookOpen, "text-emerald-300"]
]

export function ProductPreview() {
    const reduceMotion = useReducedMotion();

    return (
        <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 36, rotateX: 7 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-170 perspective-distant"
        >
            <motion.div>
                <div className="flex min-h-[470px] overflow-hidden rounded-[20px] border border-white/[0.07] bg-[#0b0a11]">
                    {/* Side Bar */}
                    <aside className="hidden w-[64px] shrink-0 flex-col items-center border-r border-white/[0.06] bg-white/[0.015] py-5 sm:flex ">

                        <div className="grid size-8 place-items-center rounded-lg bg-violet-500 text-white">
                            <Orbit className="size-4" />
                        </div>

                        <div className="mt-9 flex flex-col gap-5 text-white/25">
                            <div className="rounded-lg bg-violet-500/15 p-2 text-violet-300">
                                <LayoutDashboard className="size-4" />
                            </div>
                            <BookOpen className="mx-auto size-4" />
                            <Target className="mx-auto size-4" />
                            <Clock className="mx-auto size-4" />
                        </div>
                    </aside>
                    {/* End Side bar */}

                    {/* Main Content */}
                    <div className="min-w-0 flex-1 p-4 sm:p-6">
                        {/* Greeting */}
                        <div className="mb-6 flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-violet-300/70">
                                    Tuesday, June 18
                                </p>
                                <h2 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                                    Good morning, Meemo.
                                </h2>
                                <p className="mt-1 text-xs text-white/40">
                                    Get your coffe. Your next level is built today.
                                </p>
                            </div>
                            <div className="hidden items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs text-white/60 sm:flex">
                                <Flame className="size-4 text-orange-400" />
                                12 day streak
                            </div>
                        </div>
                        {/* End Greeting */}

                        {/* Stats Cards */}
                        <div className="grid grid-col-2 sm:grid-cols-3 gap-4">
                            {dashboardWidgets.map(([label, value, Icon, color], index) => (
                                // Understand this
                                <motion.div
                                    key={String(label)}
                                    initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: 0.7 + index * 0.1, duration: 0.5 }}
                                    className={`rounded-xl border border-white/[0.07] bg-white/[0.035] p-3.5 ${index === 2 ? "col-span-2 sm:col-span-1" : ""}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] text-white/30">{String(label)}</span>
                                        <Icon className={`size-3.5 ${String(color)}`} />
                                    </div>
                                    <strong className="mt-2 block text-lg font-semibold text-white">
                                        {String(value)}
                                    </strong>
                                </motion.div>
                            ))}
                        </div>
                        {/* End Stats Cards */}


                        <div className="mt-3 grid gap-3 lg:grid-cols-[1.3fr_0.7fr]">
                            {/* Consistency Section */}
                            <div className="rounded-xl border border-white/[0.7] bg-white/[0.025] p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-medium text-white/80">
                                            Monthly consistency
                                        </p>
                                        <p className="mt-1 text-[9px] text-white/30">Your last 30 days</p>
                                    </div>
                                    <span className="text-[10px] font-medium text-emerald-300">
                                        23 active days
                                    </span>
                                </div>
                                <div
                                    className="mt-5 grid grid-cols-10 gap-1.5"
                                    aria-label="30-day consistency heat map"
                                >
                                    {consistencyDays.map((level, index) => (
                                        <motion.div
                                            key={index}
                                            initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.4, delay: 0.75 + index * 0.025 }}
                                            title={`Day ${index + 1}: ${level === 0 ? "No activity" : `${level} completed sessions`}`}
                                            className={`aspect-square rounded-[3px] border ${level === 0 ? "border-white/5 bg-white/6" :
                                                level === 1 ? "border-emerald-800/50 bg-emerald-800/70" :
                                                    level === 2 ? "border-emerald-600/50 bg-emerald-600/80" :
                                                        "border-emerald-300/50 bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.18)]"
                                                }`}
                                        />
                                    ))}
                                </div>
                                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                                    <span className="text-[9px] text-white/25">May 20</span>
                                    <div className="flex items-center gap-1.5 text-[9px] text-white/25">
                                        <span>Less</span>
                                        {[0, 1, 2, 3].map((level) => (
                                            <span
                                                key={level}
                                                className={`size-2 rounded-[2px] ${level === 0
                                                    ? "bg-white/10"
                                                    : level === 1
                                                        ? "bg-emerald-900"
                                                        : level === 2
                                                            ? "bg-emerald-600"
                                                            : "bg-emerald-400"
                                                    }`}
                                            />
                                        ))}
                                        <span>More</span>
                                    </div>
                                    <span className="text-[9px] text-white/25">Jun 18</span>
                                </div>
                            </div>
                            {/* End Consistency Section */}
                            {/* Pomodoro Section */}
                            <div>
                                <div className="flex items-center justify-between">
                                    <p className="text-xs font-medium text-white/80">Pomodoro</p>
                                    <span className="flex items-center gap-1 text-[9px] text-emerald-300">
                                        <span className="size-1.5 rounded-full bg-emerald-400" />
                                        Focusing
                                    </span>
                                </div>
                                <div className="relative mx-auto mt-4 grid size-28 place-items-center">
                                    <svg
                                        viewBox="0 0 120 120"
                                        className="absolute inset-0 -rotate-90"
                                    >
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r="55"
                                            fill="none"
                                            stroke="rgba(255,255,255,0.07)"
                                            strokeWidth="7"
                                        />
                                        <motion.circle
                                            cx="60"
                                            cy="60"
                                            r="52"
                                            fill="none"
                                            stroke="rgb(167 139 250)"
                                            strokeWidth="7"
                                            strokeLinecap="round"
                                            pathLength="1"
                                            initial={{ pathLength: reduceMotion ? 0.78 : 0 }}
                                            animate={{ pathLength: 0.78 }}
                                            transition={{ delay: 1, duration: 1.1, ease: "easeOut" }}
                                            className="drop-shadow-[0_0_7px_rgba(167,139,250,0.45)]"
                                        />
                                    </svg>
                                    <div className="text-center">
                                        <strong className="font-mono text-xl font-medium text-white">
                                            19:32
                                        </strong>
                                        <p className="mt-1 text-[8px] uppercase text-white/30">
                                            Focus
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-3 flex items-center justify-center gap-2 text-[9px] text-white/35 whitespace-nowrap">
                                    <Clock3 className="size-3 text-violet-300" />
                                    Session 3 of 4
                                </div>
                            </div>
                            {/* End Pomodoro Section */}
                        </div>
                    </div>
                    {/* End Main Content */}
                </div>
            </motion.div>

            {/* Streak Floating Card */}
            <motion.div
                animate={reduceMotion ? undefined : { y: [0, 6, 0], rotate: [-2, -1, -2] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-7 -left-2 hidden w-48 rounded-2xl border border-white/10 bg-[#191622]/90 p-3.5 shadow-2xl backdrop-blur-xl sm:block"
            >
                <div className="flex items-center gap-3">
                    <div className="grid size-9 place-items-center rounded-xl bg-orange-400/10 text-orange-300">
                        <Flame className="size-4" />
                    </div>
                    <div>
                        <p className="text-[10px] text-white/35">New personal best</p>
                        <p className="mt-0.5 text-xs font-medium text-white">12 day streak</p>
                    </div>
                </div>
            </motion.div>
            {/* End Streak Floating Card */}
        </motion.div >
    )
}