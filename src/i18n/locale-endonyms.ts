import type { Locale } from "./translation";

// Each language in its own name. Never translated, so any reader finds their language.
export const LOCALE_ENDONYMS = {
  en: "English",
  es: "Español",
  he: "עברית",
  hi: "हिन्दी",
} as const satisfies Record<Locale, string>;
