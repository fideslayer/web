import { LOCAL_STORAGE_KEYS } from "../localStorageKeys";
import { LOCALES, isLocale, type Locale } from "./locales";

export function readLocale(): Locale {
  if (!isBrowser()) return "en";

  const stored = window.localStorage.getItem(LOCAL_STORAGE_KEYS.language);
  if (isLocale(stored)) return stored;

  for (const tag of window.navigator.languages) {
    const match = LOCALES.find((entry) =>
      tag.toLowerCase().startsWith(entry.code),
    );
    if (match) return match.code;
  }
  return "en";
}

export function persistLocale(locale: Locale) {
  if (!isBrowser()) return;
  window.localStorage.setItem(LOCAL_STORAGE_KEYS.language, locale);
}

function isBrowser() {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}
