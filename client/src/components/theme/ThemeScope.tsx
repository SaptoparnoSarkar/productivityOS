"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { applyTheme, getTheme, subscribe, themeScript } from "./theme";

// Applies the saved theme while the dashboard is mounted, and removes it on the
// way out so the landing and auth pages stay dark.
export function ThemeScope() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => null);

  useLayoutEffect(() => {
    applyTheme(getTheme());
    return () => applyTheme(null);
  }, []);

  useEffect(() => {
    if (theme) applyTheme(theme);
  }, [theme]);

  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
}
