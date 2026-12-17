import { ArrowRight, LucideIcon } from "lucide-react"
import Link from "next/link";

type Shades = "violet" | "amber" | "blue" | "rose" | "emerald";

const SHADES: Record<Shades, { icon: string; glow: string; button: string }> = {
    violet: {
        icon: "border-violet-400/25 bg-violet-400/10 text-violet-300",
        glow: "bg-violet-500/20",
        button: "bg-violet-500 hover:bg-violet-400"
    },
    amber: {
        icon: "border-amber-400/25 bg-amber-400/10 text-amber-300",
        glow: "bg-amber-500/20",
        button: "bg-amber-500 hover:bg-amber-400",
    },
    blue: {
        icon: "border-blue-400/25 bg-blue-400/10 text-blue-300",
        glow: "bg-blue-500/20",
        button: "bg-blue-500 hover:bg-blue-400",
    },
    rose: {
        icon: "border-rose-400/25 bg-rose-400/10 text-rose-300",
        glow: "bg-rose-500/20",
        button: "bg-rose-500 hover:bg-rose-400",
    },
    emerald: {
        icon: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
        glow: "bg-emerald-500/20",
        button: "bg-emerald-500 hover:bg-emerald-400",
    },
}

type Props = {
    icon: LucideIcon;
    eyebrow: string;
    title: string;
    description: string;
    actionLabel: string;
    actionHref: string;
    footnote: string;
    shade?: Shades;
    compact?: boolean;
}



export default function EmptyState({ icon: Icon, eyebrow, title, description, actionLabel, actionHref, footnote, shade = "violet", compact = false }: Props) {
    const colors = SHADES[shade];
    return (
        <section className={`relative isolate flex w-full max-w-4xl overflow-hidden rounded-[28px] border border-white/10 mx-auto bg-[var(--th-card,#101018)] px-6 text-center shadow-2xl shadow-black/20 
            ${compact ? "min-h-90 py-12" : "min-h-120 py-16"}
        `}>
            <div className={`absolute left-1/2 top-0 -z-10 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl ${colors.glow}`} />
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_0%,color-mix(in_srgb,var(--color-white)_7%,transparent),transparent_38%)]" />

            <div className="flex max-w-xl flex-col items-center m-auto">
                <div className={`mb-7 grid size-20 place-items-center rounded-3xl border shadow-lg ${colors.icon}`}>
                    <Icon className="size-9" strokeWidth={1.7} />
                </div>

                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-white/40">
                    {eyebrow}
                </p>
                <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                    {title}
                </h2>
                <p className="mt-4 max-w-lg text-pretty text-base leading-7 text-slate-400">
                    {description}
                </p>

                <Link
                    href={actionHref}
                    className={`group mt-8 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg hover:-translate-y-0.5 ${colors.button} transition duration-200`}
                >
                    {actionLabel}
                    <ArrowRight className="size-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>

                <div className="mt-9 flex items-center gap-3 text-xs text-white/35">
                    <span className="h-px w-8 bg-white/10" />
                    <span>{footnote}</span>
                    <span className="h-px w-8 bg-white/10" />
                </div>



            </div>
        </section>
    )
}