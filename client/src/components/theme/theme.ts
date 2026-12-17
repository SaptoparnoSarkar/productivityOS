export const THEMES = [
  { id: "dark", label: "Dark", swatch: "#734bcf", background: "#0a0a0f" },
  { id: "light", label: "Light", swatch: "#6d42c7", background: "#f5f4f8" },
  { id: "pink", label: "Pink", swatch: "#c2366f", background: "#fdf2f6" },
] as const;

export type Theme = (typeof THEMES)[number]["id"];

const STORAGE_KEY = "productivityos-theme";
const listeners = new Set<() => void>();

export function getTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return THEMES.find((t) => t.id === stored)?.id ?? "dark";
  } catch {
    return "dark";
  }
}

// Dark is the stylesheet default, so it is represented by no attribute at all.
export function applyTheme(theme: Theme | null) {
  const root = document.documentElement;
  if (!theme || theme === "dark") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

export function setTheme(theme: Theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage unavailable: the theme still applies for this visit.
  }
  applyTheme(theme);
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

// Runs while the HTML is parsed, so a saved theme is applied before first paint.
export const themeScript = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="pink")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;
