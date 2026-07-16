// useTheme.js
// ─────────────────────────────────────────────────────────────────
// Detects system dark/light mode preference and tracks changes.
// ─────────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";

export default function useTheme() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e) => setIsDark(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  return { isDark, theme: isDark ? "dark" : "light" };
}
