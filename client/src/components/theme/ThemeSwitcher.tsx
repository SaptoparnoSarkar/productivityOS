"use client";

import { useSyncExternalStore } from "react";
import { getTheme, setTheme, subscribe, THEMES } from "./theme";

export function ThemeSwitcher() {
  const current = useSyncExternalStore(subscribe, getTheme, () => null);

  return (
    <div
      role="group"
      aria-label="Theme"
      className="flex items-center gap-1 rounded-lg border border-white/8 bg-white/[0.035] p-1"
    >
      {THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          onClick={() => setTheme(theme.id)}
          aria-pressed={current === theme.id}
          aria-label={`${theme.label} theme`}
          title={theme.label}
          className={`grid size-7 cursor-pointer place-items-center rounded-md transition hover:bg-white/[0.07] ${
            current === theme.id ? "bg-white/10" : ""
          }`}
        >
          <span
            className="size-4 rounded-full border border-white/25"
            style={{
              background: `linear-gradient(135deg, ${theme.background} 50%, ${theme.swatch} 50%)`,
            }}
          />
        </button>
      ))}
    </div>
  );
}
