// Single source of truth for locale metadata. Each locale loads as its own chunk.
// Type-only: the en catalog is not bundled by this import.
import type enMessages from "./locales/en";

export const LOCALES = [
  { code: "en", nativeName: "English", dir: "ltr" },
  { code: "es", nativeName: "Español", dir: "ltr" },
  { code: "he", nativeName: "עברית", dir: "rtl" },
  { code: "hi", nativeName: "हिन्दी", dir: "ltr" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export type TranslationKey = keyof typeof enMessages;
export type Messages = Record<TranslationKey, string>;

const LOADERS: Record<Locale, () => Promise<Messages>> = {
  en: () => import("./locales/en").then((m) => m.default satisfies Messages),
  es: () => import("./locales/es").then((m) => m.default satisfies Messages),
  he: () => import("./locales/he").then((m) => m.default satisfies Messages),
  hi: () => import("./locales/hi").then((m) => m.default satisfies Messages),
};

const cache = new Map<Locale, Messages>();

export function isLocale(value: string | null | undefined): value is Locale {
  return LOCALES.some((entry) => entry.code === value);
}

export function localeDirection(locale: Locale): "ltr" | "rtl" {
  return LOCALES.find((entry) => entry.code === locale)?.dir ?? "ltr";
}

export function getLoadedMessages(locale: Locale): Messages | undefined {
  return cache.get(locale);
}

export async function loadMessages(locale: Locale): Promise<Messages> {
  const cached = cache.get(locale);
  if (cached) return cached;
  const messages = await LOADERS[locale]();
  cache.set(locale, messages);
  return messages;
}

let activeLocale: Locale = "en";

// Called by I18nProvider when a locale's messages are applied.
export function setActiveLocale(locale: Locale) {
  activeLocale = locale;
}

export function formatTranslation(
  template: string,
  variables: Record<string, string> = {},
) {
  return template.replace(
    /\{([a-zA-Z0-9_]+)\}/g,
    (match, name: string) => variables[name] ?? match,
  );
}

// For code outside React, such as thrown errors. Returns the key only if nothing is loaded.
export function translate(
  key: TranslationKey,
  variables: Record<string, string> = {},
) {
  const messages = getLoadedMessages(activeLocale) ?? getLoadedMessages("en");
  return formatTranslation(messages?.[key] ?? key, variables);
}
