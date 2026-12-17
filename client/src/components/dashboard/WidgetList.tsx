import { LucideIcon } from "lucide-react";
import Link from "next/link";

// Full class strings, so Tailwind can detect them.
const TONES = {
  violet: "bg-violet-400/10 text-violet-300",
  cyan: "bg-cyan-400/10 text-cyan-300",
  rose: "bg-rose-400/10 text-rose-300",
  amber: "bg-amber-400/10 text-amber-300",
};

export function WidgetList({ children }: { children: React.ReactNode }) {
  return (
    <ul className="-mx-2 flex max-h-68 flex-col gap-1 overflow-y-auto [scrollbar-width:thin]">
      {children}
    </ul>
  );
}

type WidgetRowProps = {
  href: string;
  icon: LucideIcon;
  tone: keyof typeof TONES;
  title: string;
  meta: React.ReactNode;
};

export function WidgetRow({ href, icon: Icon, tone, title, meta }: WidgetRowProps) {
  return (
    <li>
      <Link
        href={href}
        className="group/row flex items-center gap-3 rounded-xl border border-transparent px-2 py-2 transition hover:border-white/[0.07] hover:bg-white/4"
      >
        <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${TONES[tone]}`}>
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-white/85 transition group-hover/row:text-white">
          {title}
        </span>
        <span className="shrink-0 rounded-md bg-white/4 px-2 py-1 text-[11px] text-slate-400">
          {meta}
        </span>
      </Link>
    </li>
  );
}
