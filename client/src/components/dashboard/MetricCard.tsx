import { motion, useReducedMotion } from "framer-motion";
import { Icon, LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: number;
  text?: string;
  isActive?: boolean;
  Icon: LucideIcon;
  tone?: "violet" | "cyan" | "emerald" | "amber";
};

const tones = {
  violet: {
    icon: "bg-violet-400/10 text-violet-300",
    glow: "from-violet-500/[0.1]",
  },
  cyan: {
    icon: "bg-cyan-400/10 text-cyan-300",
    glow: "from-cyan-500/[0.08]",
  },
  emerald: {
    icon: "bg-emerald-400/10 text-emerald-300",
    glow: "from-emerald-500/[0.08]",
  },
  amber: {
    icon: "bg-amber-400/10 text-amber-300",
    glow: "from-amber-500/[0.08]",
  },
};



export function MetricCard({ label, value, text, isActive, Icon, tone = "violet" }: MetricCardProps) {
  const colors = tones[tone];
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={reducedMotion ? false : {
        opacity: 0,
        translateY: 20,
      }}
      animate={{
        opacity: 1,
        translateY: 0
      }}
      className="group relative overflow-hidden rounded-2xl border border-white/7 bg-white/2.5 p-5 text-white transition-colors hover:border-white/12 hover:bg-white/2.5 ">
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${colors.glow} to-transparent opacity-0 transition-opacity group-hover:opacity-100`} />
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{label}</span>
          <span className={`grid size-8 place-items-center rounded-lg ${colors.icon}`}>
            <Icon className="size-4" />
          </span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-4">
          <strong className="text-3xl font-semibold tracking-[-0.04em]">
            {value}
          </strong>
          <span
            className={`mb-1 size-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-white/15"
              }`}
            aria-label={isActive ? "Active" : "No activity yet"}
          />
        </div>
        <p className="mt-2 truncate text-[11px] text-white/25">
          {value === 0 ? text : "Updated from your activity"}
        </p>
      </div>
    </motion.div>
  );
}
