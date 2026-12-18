import type { Locale } from "./translation";

// Each language in its own name. Never translated, so any reader finds their language.
const LOCALE_ENDONYMS = {
  en: "English",
  es: "Español",
  he: "עברית",
  hi: "हिन्दी",
} as const satisfies Record<Locale, string>;

const LOCALES: readonly Locale[] = ["en", "es", "he", "hi"];

// Locale and endonym pairs in menu order, typed so callers need no cast.
export const LOCALE_OPTIONS = LOCALES.map(
  (locale) => [locale, LOCALE_ENDONYMS[locale]] as const,
);
