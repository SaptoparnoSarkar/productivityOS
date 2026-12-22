"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowRight, Check, Focus, Orbit, Target, Trophy, Zap } from "lucide-react";
import Link from "next/link";
import { ProductPreview } from "./ProductPreview";
import { StepVisual } from "./StepVisual";
import { useRef, useState } from "react";



const features = [
    {
        icon: Target,
        number: "01",
        title: "Turn goals into a system",
        description: "Break ambitions goals into subjects, milestones, and a daily plan you can actually finish."
    },
    {
        icon: Focus,
        number: '02',
        title: "Deep Work",
        description: "Start a focused session, stay in one lane, and get some real work done without switching between tasks."
    },
    {
        icon: Trophy,
        number: "03",
        title: "Make progress Visible",
        description: "Earn XP, Build Streaks, and keep a record of wins that makes consistency feel rewarding."
    }
];

const steps = [
    {
        number: '01',
        title: "Set the goal",
        description: "Pick what you want to get good at and break it into milestones.",


    },
    {
        number: '02',
        title: 'Plan today',
        description: 'Choose the few things that move it forward today',

    },
    {
        number: '03',
        title: 'Do the work',
        description: 'Start a deep work session and stay in one lane',

    },
    {
        number: '04',
        title: 'Level up',
        description: 'Finish, earn XP, keep your streak alive.',

    }
]


const reveal = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 },
};

const stats = [
    ["12.4k", "focused hours logged"],
    ["83%", "weekly goal completion"],
    ["28 days", "average active streak"],
    ["4.5/5", "from focused builders"]
];



export default function LandingPage() {

    const [active, setActive] = useState(0);
    const stepsRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: stepsRef,
        offset: ["start center", "end center"],
    });
    useMotionValueEvent(scrollYProgress, "change", (progress) => {
        setActive(Math.min(steps.length - 1, Math.floor(progress * steps.length)));
    });



    const reduceMotion = useReducedMotion();
    return (
        <main className="relative isolate text-white min-h-screen overflow-x-clip bg-[#08070d]">
            {/* Header Background */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute left-1/2 -top-88 size-200 -translate-x-1/2 rounded-full bg-violet-700/20 blur-[150px]" />
                <motion.div
                    animate={reduceMotion ? undefined : { x: [0, 60, 0], y: [0, 35, 0] }}
                    transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-48 top-112 size-136 rounded-full bg-fuchsia-800/10 blur-[140px]"
                />
                <div className="absolute inset-x-0 top-0 h-168 bg-[linear-gradient(rgba(255,255,255,0.028)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.028)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
            </div>
            {/* End Header Background */}

            <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
                <div aria-label="ProductivityOS home" className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-lg bg-violet-500 shadow-[0_0_24px_rgba(139,92,246,0.35)]">
                        <Orbit className="size-4.5" />
                    </span>
                    <span className="text-sm font-semibold tracking-tight">
                        Productivity<span className="text-violet-300">OS</span>
                    </span>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <Link href='/signin' className="px-3 py-2 text-xs font-medium text-white/60 hover:text-white sm:text-sm transition-colors">
                        Sign in
                    </Link>
                    <Link href='/signup' className="rounded-lg border border-violet-300/20 bg-violet-500 px-3.5 py-2 text-xs font-semibold shadow-[0_8px_28px_rgba(124,58,237,0.3)] hover:-translate-y-0.5 hover:bg-violet-400 sm:px-4 sm:text-sm transition ">
                        Start Building
                    </Link>
                </div>
            </header>

            <section className="mx-auto w-full max-w-7xl items-center gap-16 px-5 pb-24 pt-16 sm:px-8 sm:pt-24 grid lg:grid-cols-[0.88fr_1.12fr] lg:gap-12 lg:px-10 lg:pb-32 lg:pt-28">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    transition={{ staggerChildren: reduceMotion ? 0 : 0.1 }}
                    className="relative z-10 max-w-2xl"
                >
                    <motion.div
                        variants={reveal}
                        transition={{ duration: 0.6 }}
                        className="mb-7 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-violet-300"
                    >
                        {/* Plain line */}
                        <span className="h-px w-8 bg-violet-400/60" />
                        Your personal progress system
                    </motion.div>
                    <motion.h1
                        variants={reveal}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-[5rem]"
                    >
                        Build a life that
                        <span className="block bg-linear-to-r from-violet-300 via-fuchsia-200 to-white bg-clip-text text-transparent">
                            levels up.
                        </span>
                    </motion.h1>
                    <motion.p
                        variants={reveal}
                        transition={{ duration: 0.7 }}
                        className="mt-7 max-w-xl text-base leading-7 text-white/50 sm:text-lg sm:leading-8"
                    >
                        One focused workspace for your goals, daily habits, deep work, and
                        wins. Turn consistency into momentum you can see.
                    </motion.p>
                    <motion.div
                        variants={reveal}
                        transition={{ duration: 0.7 }}
                        className="mt-9 flex flex-col gap-3 sm:flex-row"
                    >
                        <Link
                            href="/signup"
                            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0a0810] transition hover:-translate-y-0.5 hover:bg-violet-100"
                        >
                            Start your journey
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                        <a
                            href="#how-it-works"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-6 py-3.5 text-sm font-medium text-white/65 hover:border-white/20 hover:bg-white/[0.07] hover:text-white not-last:transition"
                        >
                            See how it works
                        </a>
                    </motion.div>
                    <motion.div
                        variants={reveal}
                        transition={{ duration: 0.7 }}
                        className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/35"
                    >
                        {["Free to start", "No credit card", "Set up in 2 minutes"].map(
                            (item) => (
                                <span key={item} className="flex items-center gap-1.5">
                                    <Check className="size-3 text-violet-300" />
                                    {item}
                                </span>
                            ),
                        )}
                    </motion.div>
                </motion.div>

                <ProductPreview />
            </section>

            {/* Stats Section */}
            <section className="border-y border-white/6 bg-white/[0.018]">
                <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/6 px-5 sm:px-8 md:grid-cols-4 lg:px-10">
                    {stats.map(([label, value]) => (
                        <div
                            key={label} className="px-4 py-8 text-center sm:py-10">
                            <strong className="text-2xl font-semibold text-white sm:text-3xl">
                                {label}
                            </strong>
                            <p className="mt-2 text-[11px] text-white/35 sm:text-xs">{value}</p>
                        </div>
                    ))}
                </div>
            </section>
            {/* How it works section */}
            <section
                id="how-it-works"
                className="mx-auto w-full max-w-7xl scroll-mt-8 px-5 py-24 sm:px-8 sm:py-32 lg:px-10"
            >
                <div>
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
                        One loop.
                    </p>
                    <h2 className="mt-5 max-w-lg text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
                        How it works
                    </h2>
                    <p className="mt-6 max-w-md text-sm leading-7 text-white/45">
                        4 simple steps to level up your productivity game.
                    </p>
                </div>

                <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-20">
                    <div ref={stepsRef} className="space-y-16 lg:space-y-0">
                        {steps.map((step, i) => (
                            <div
                                key={step.number}
                                className={`flex flex-col justify-center transition-opacity duration-300 lg:min-h-[50vh] ${i === active ? "" : "lg:opacity-35"}`}
                            >
                                <span className="font-mono text-xs text-violet-300">{step.number}</span>
                                <h3 className="mt-3 text-2xl font-medium">{step.title}</h3>
                                <p className="mt-2 max-w-md text-sm leading-6 text-white/45">{step.description}</p>
                                <div className="mt-6 lg:hidden">
                                    <StepVisual index={i} />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="hidden lg:sticky lg:top-[calc(50vh-10rem)] lg:block lg:self-start">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={active}
                                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -24 }}
                                transition={{ duration: 0.3 }}
                            >
                                <StepVisual index={active} />
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </section>

            {/* System Section */}
            <section
                className="mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 sm:py-32 lg:px-10"
            >
                <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
                    <div>
                        <p className="text-xs font-medium uppercase tracking-[0.2em] text-violet-300">
                            One connected system
                        </p>
                        <h2 className="mt-5 max-w-lg text-4xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">
                            Less juggling.
                            <span className="block text-white/35">More becoming.</span>
                        </h2>
                        <p className="mt-6 max-w-md text-sm leading-7 text-white/45">
                            Stop stitching together disconnected trackers. ProductivityOS
                            turns intention, focus, and reflection into one repeatable loop.
                        </p>
                    </div>

                    <div className="border-t border-white/8">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <motion.article
                                    key={feature.title}
                                    initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.45 }}
                                    transition={{ delay: index * 0.08, duration: 0.55 }}
                                    className="group grid gap-5 border-b border-white/8 py-7 sm:grid-cols-[48px_1fr_auto] sm:items-start sm:py-8"
                                >
                                    <div className="grid size-11 place-items-center rounded-xl border border-violet-300/10 bg-violet-400/8 text-violet-300 transition group-hover:bg-violet-400/[0.14]">
                                        <Icon className="size-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-medium text-white">{feature.title}</h3>
                                        <p className="mt-2 max-w-lg text-sm leading-6 text-white/40">
                                            {feature.description}
                                        </p>
                                    </div>
                                    <span className="hidden font-mono text-xs text-white/20 sm:block">
                                        {feature.number}
                                    </span>
                                </motion.article>
                            );
                        })}
                    </div>
                </div>
            </section>
            {/* End System Section */}

            {/*Features*/}
            <section className="px-5 pb-8 sm:px-8 lg:px-10">
                <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[28px] border border-violet-300/15 bg-[linear-gradient(130deg,rgba(124,58,237,0.23),rgba(20,15,31,0.9)_42%,rgba(14,12,21,0.95))] px-6 py-16 text-center sm:px-12 sm:py-20">
                    <motion.div
                        animate={reduceMotion ? undefined : { scale: [1, 1.12, 1] }}
                        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute left-1/2 top-1/2 -z-0 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/15 blur-[90px]"
                    />
                    <div className="relative z-10">
                        <Zap className="mx-auto size-6 text-violet-300" />
                        <h2 className="mx-auto mt-6 max-w-2xl text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
                            Your progress deserves a place to compound.
                        </h2>
                        <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-white/45 sm:text-base">
                            Start small today. Build the system your future self will thank you
                            for.
                        </p>
                        <Link
                            href="/signup"
                            className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#0a0810] transition hover:-translate-y-0.5 hover:bg-violet-100"
                        >
                            Create your workspace
                            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </section>
            {/*End Features*/}

            {/* Footer */}
            <footer className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-9 text-xs text-white/30 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
                <div className="flex items-center gap-2">
                    <Orbit className="size-4 text-violet-300/70" />
                    <span>ProductivityOS</span>
                </div>
                <p>Build deliberately. Progress consistently.</p>
                <div className="flex gap-5">
                    <Link href="/signin" className="transition-colors hover:text-white">
                        Sign in
                    </Link>
                    <Link href="/signup" className="transition-colors hover:text-white">
                        Get started
                    </Link>
                </div>
            </footer>
            {/* End Footer */}
        </main>
    )
}