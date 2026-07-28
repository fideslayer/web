import { useCallback, useEffect, useMemo, useState } from "react";

export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "startup:web:theme";
const THEME_MODES = new Set<ThemeMode>(["light", "dark"]);

export function useThemeMode() {
  const [theme, setThemeState] = useState<ThemeMode>(readThemeMode);

  useEffect(() => {
    applyThemeMode(theme);
    persistThemeMode(theme);
  }, [theme]);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
  }, []);

  return useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
}

export function initializeThemeMode() {
  applyThemeMode(readThemeMode());
}

function readThemeMode(): ThemeMode {
  if (!isBrowser()) return "dark";

  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (isThemeMode(stored)) return stored;

  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function persistThemeMode(theme: ThemeMode) {
  if (!isBrowser()) return;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}

function applyThemeMode(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
}

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function isThemeMode(value: string | null): value is ThemeMode {
  return value !== null && THEME_MODES.has(value as ThemeMode);
}
