import { cast } from "./type-assertions";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LOCAL_STORAGE_KEYS } from "./localStorageKeys";

export type ThemeMode = "light" | "dark";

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

  const stored = window.localStorage.getItem(LOCAL_STORAGE_KEYS.theme);
  if (isThemeMode(stored)) return stored;

  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function persistThemeMode(theme: ThemeMode) {
  if (!isBrowser()) return;
  window.localStorage.setItem(LOCAL_STORAGE_KEYS.theme, theme);
}

function applyThemeMode(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
}

function isBrowser() {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function isThemeMode(value: string | null): value is ThemeMode {
  return value !== null && THEME_MODES.has(cast<ThemeMode>(value));
}
