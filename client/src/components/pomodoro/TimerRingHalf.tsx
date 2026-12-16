import { Verdict } from "@/types/pomodoro";
import { motion, useReducedMotion } from "framer-motion";


type TimerRingHalfProps = {
    remaining: number;
    total: number;
    label: string;
    verdict: Verdict | null;
}

const RADIUS = 110;
const ARC_LENGTH = Math.PI * RADIUS;

export default function TimerRingHalf({ remaining, total, label, verdict }: TimerRingHalfProps) {
    const reduceMotion = useReducedMotion();
    const safeTotal = Math.max(total, 1);
    const remainingProgress = Math.min(1, Math.max(0, remaining / safeTotal));
    const dashOffset = ARC_LENGTH * (1 - remainingProgress);


    const statusLabel = verdict === 'paused' ? "PAUSED" : "FOCUS";

    return (
        <div className="relative h-[205px] w-[min(100%,340px)]">
            <svg
                viewBox="0 0 300 170"
                className="h-full w-full"
                aria-hidden="true"
            >
                <path
                    d="M 40 145 A 110 110 0 0 1 260 145"
                    fill="none"
                    stroke="color-mix(in srgb, var(--color-white) 8%, transparent)"
                    strokeWidth="10"
                    strokeLinecap="round"
                />
                <path
                    d="M 40 145 A 110 110 0 0 1 260 145"
                    fill="none"
                    stroke="url(#focusGradient)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ARC_LENGTH}
                    strokeDashoffset={dashOffset}
                    className="transition-[stroke-dashoffset] duration-300"
                />
                <defs>
                    <linearGradient id="focusGradient" x1="40" y1="145" x2="260" y2="145" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#8b5cf6" />
                        <stop offset="0.52" stopColor="#34d399" />
                        <stop offset="1" stopColor="#bef264" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute inset-x-0 bottom-3 text-center">
                <p className="text-[11px] font-semibold tracking-[0.28em] text-slate-500">{statusLabel}</p>
                <p className="mt-1 font-mono text-5xl font-semibold tabular-nums tracking-tight text-white sm:text-6xl">{label}</p>
                <div className="mx-auto mt-4 h-1.5 w-44 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                        className="h-full origin-left rounded-full bg-linear-to-r from-emerald-500 to-lime-300 shadow-[0_0_12px_rgba(74,222,128,0.65)]"
                        initial={false}
                        animate={{ scaleX: remainingProgress }}
                        transition={{ duration: reduceMotion ? 0 : 0.8, ease: "linear" }}
                    />
                </div>
            </div>
        </div>
    )

}