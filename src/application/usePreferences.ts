import { useCallback, useEffect, useState } from "react";
import type { Lang } from "../lib/i18n";
import type { ThemeMode } from "../shell/TopBar";

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem("quicklink-theme");
  if (saved === "light" || saved === "dark") return saved;
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }
  return "dark";
}

function getInitialLang(): Lang {
  const saved = localStorage.getItem("quicklink-lang");
  return saved === "es" || saved === "en" ? saved : "es";
}

export function usePreferences() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    localStorage.setItem("quicklink-lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("quicklink-theme", theme);
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light");
    } else {
      root.classList.remove("light");
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => (prev === "es" ? "en" : "es"));
  }, []);

  return { lang, theme, toggleTheme, toggleLang };
}
