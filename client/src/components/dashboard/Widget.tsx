"use client";
import { useRef } from "react";
import { LucideIcon } from "lucide-react";

type WidgetProps = {
  title: string;
  children: React.ReactNode;
  icon: LucideIcon;
  eyebrow?: string;
};

export function Widget(props: WidgetProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (ev: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--x-px", `${ev.clientX - rect.left}px`);
    card.style.setProperty("--y-px", `${ev.clientY - rect.top}px`);
  };
  const Icon = props.icon;

  return (
    <div
      className={`group relative min-h-[300px] overflow-hidden rounded-2xl border border-white/[0.07] bg-white/2.5 transition-colors hover:border-white/11 hover:bg-white/[0.035]`}
      ref={cardRef}
      onPointerMove={handlePointerMove}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(500px_circle_at_var(--x-px)_var(--y-px),rgba(139,92,246,0.08),transparent_50%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative flex h-full flex-col text-white">
        <div className="flex items-center justify-between border-b border-white/6 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid size-8 place-items-center rounded-lg border border-violet-300/10 bg-violet-400/8 text-violet-300">
              <Icon className="size-4" />
            </div>
            <div>
              <div className="text-sm font-medium text-white/85">{props.title}</div>
              {props.eyebrow && (
                <p className="mt-0.5 text-[10px] text-white/25">{props.eyebrow}</p>
              )}
            </div>
          </div>
          <span className="size-1.5 rounded-full bg-white/15 transition-colors group-hover:bg-violet-300" />
        </div>
        <div className="flex flex-1 flex-col p-5">{props.children}</div>
      </div>
    </div>
  )
}
