import en from "./locales/en.json";

// Single source of truth for locale metadata. Catalogs are flat per-locale JSON files in locales/.
export const LOCALES = [
  { code: "en", nativeName: "English", dir: "ltr" },
  { code: "es", nativeName: "Español", dir: "ltr" },
  { code: "he", nativeName: "עברית", dir: "rtl" },
  { code: "hi", nativeName: "हिन्दी", dir: "ltr" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
// Type-only key union, derived from en.json, which is bundled in this module.
export type TranslationKey = keyof typeof import("./locales/en.json");
export type Messages = Record<TranslationKey, string>;

// en is bundled and seeded in the cache, so the English fallback never needs a network chunk.
// Each other locale loads as its own chunk. The `satisfies Messages` loaders make tsc fail
// when a locale misses a key.
const LOADERS: Record<Locale, () => Promise<Messages>> = {
  en: () => Promise.resolve(en satisfies Messages),
  es: () =>
    import("./locales/es.json").then((m) => m.default satisfies Messages),
  he: () =>
    import("./locales/he.json").then((m) => m.default satisfies Messages),
  hi: () =>
    import("./locales/hi.json").then((m) => m.default satisfies Messages),
};

const cache = new Map<Locale, Messages>([["en", en satisfies Messages]]);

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

// Test seam: swaps one locale's loader and drops its cached catalog, because test-setup.ts
// preloads every locale. Returns a function that restores the previous state.
export function replaceLocaleLoaderForTests(
  locale: Locale,
  loader: () => Promise<Messages>,
): () => void {
  const original = LOADERS[locale];
  const cached = cache.get(locale);
  LOADERS[locale] = loader;
  cache.delete(locale);
  return () => {
    LOADERS[locale] = original;
    if (cached) cache.set(locale, cached);
  };
}
