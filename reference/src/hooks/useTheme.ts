import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => document.documentElement.dataset.theme === "light" ? "light" : "dark");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#FAFAF7" : "#121310");
    try { localStorage.setItem("jianshen-theme", theme); } catch (_) {}
  }, [theme]);

  return { theme, toggleTheme: () => setTheme((current) => current === "light" ? "dark" : "light") };
}
