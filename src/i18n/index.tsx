// cspell:disable
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { LOCAL_STORAGE_KEYS } from "../local-storage/localStorageKeys";
import { TRANSLATIONS, type Locale, type TranslationKey } from "./translation";
import {
  LOADED_TRANSLATIONS,
  registerTranslations,
} from "./registration/registry";

export type { Locale, TranslationKey } from "./translation";

type TranslationVariables = Record<string, string>;

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, variables?: TranslationVariables) => string;
};

const SUPPORTED_LOCALES: ReadonlySet<string> = new Set<Locale>([
  "en",
  "es",
  "he",
  "hi",
]);
const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLocale,
}: {
  children: ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocaleState] = useState<Locale>(
    () => initialLocale ?? readLocale(),
  );
  // Renders nothing until the first locale's dictionary is loaded, so no English flashes.
  const [ready, setReady] = useState(
    () => LOADED_TRANSLATIONS[locale] !== undefined,
  );

  useEffect(() => {
    if (ready) return;
    let active = true;
    // Also on failure: t() falls back to English, so the app still renders.
    void loadTranslations(locale)
      .catch((error: unknown) => {
        console.error("Failed to load translations", error);
      })
      .then(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [locale, ready]);

  useEffect(() => {
    persistLocale(locale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === "he" ? "rtl" : "ltr";
    }
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    void loadTranslations(nextLocale)
      .then(() => {
        setLocaleState(nextLocale);
      })
      .catch((error: unknown) => {
        console.error("Failed to load translations", error);
      });
  }, []);

  const t = useCallback(
    (key: TranslationKey, variables: TranslationVariables = {}) => {
      const dictionary = LOADED_TRANSLATIONS[locale] ?? TRANSLATIONS.en;
      return formatTranslation(dictionary[key], variables);
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  if (!ready) return null;
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const value = useContext(I18nContext);
  if (!value)
    throw new Error("useTranslation must be used inside I18nProvider");
  return value;
}

// Each locale loads its own generated module, so one chunk holds one language.
const LOCALE_LOADERS = {
  es: () => import("./locales/es.generated").then((m) => m.TRANSLATIONS_ES),
  he: () => import("./locales/he.generated").then((m) => m.TRANSLATIONS_HE),
  hi: () => import("./locales/hi.generated").then((m) => m.TRANSLATIONS_HI),
};

async function loadTranslations(locale: Locale): Promise<void> {
  if (locale === "en" || LOADED_TRANSLATIONS[locale]) return;
  registerTranslations({ [locale]: await LOCALE_LOADERS[locale]() });
}

function formatTranslation(template: string, variables: TranslationVariables) {
  return template.replaceAll(
    /\{([a-zA-Z0-9_]+)\}/g,
    (match, name: string) => variables[name] ?? match,
  );
}

function readLocale(): Locale {
  if (!isBrowser()) return "en";

  const stored = globalThis.localStorage.getItem(LOCAL_STORAGE_KEYS.language);
  if (isLocale(stored)) return stored;

  const preferred = globalThis.navigator.language.toLowerCase();
  if (preferred.startsWith("he")) return "he";
  if (preferred.startsWith("hi")) return "hi";
  return preferred.startsWith("es") ? "es" : "en";
}

function persistLocale(locale: Locale) {
  if (!isBrowser()) return;
  globalThis.localStorage.setItem(LOCAL_STORAGE_KEYS.language, locale);
}

function isBrowser() {
  return (
    globalThis.window !== undefined && globalThis.localStorage !== undefined
  );
}

function isLocale(value: string | null): value is Locale {
  return value !== null && SUPPORTED_LOCALES.has(value);
}
