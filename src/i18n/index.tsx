import { cast } from "../type-assertions";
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
import { LOCAL_STORAGE_KEYS } from "../localStorageKeys";
import { TRANSLATIONS, type Locale, type TranslationKey } from "./translation";

export type { Locale, TranslationKey } from "./translation";

type TranslationVariables = Record<string, string>;

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, variables?: TranslationVariables) => string;
};

const SUPPORTED_LOCALES = new Set<Locale>(["en", "es", "he", "hi"]);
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

  useEffect(() => {
    persistLocale(locale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale === "he" ? "rtl" : "ltr";
    }
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
  }, []);

  const t = useCallback(
    (key: TranslationKey, variables: TranslationVariables = {}) => {
      return formatTranslation(TRANSLATIONS[locale][key], variables);
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const value = useContext(I18nContext);
  if (!value)
    throw new Error("useTranslation must be used inside I18nProvider");
  return value;
}

function formatTranslation(template: string, variables: TranslationVariables) {
  return template.replace(
    /\{([a-zA-Z0-9_]+)\}/g,
    (match, name: string) => variables[name] ?? match,
  );
}

function readLocale(): Locale {
  if (!isBrowser()) return "en";

  const stored = window.localStorage.getItem(LOCAL_STORAGE_KEYS.language);
  if (isLocale(stored)) return stored;

  const preferred = window.navigator.language.toLowerCase();
  if (preferred.startsWith("he")) return "he";
  if (preferred.startsWith("hi")) return "hi";
  return preferred.startsWith("es") ? "es" : "en";
}

function persistLocale(locale: Locale) {
  if (!isBrowser()) return;
  window.localStorage.setItem(LOCAL_STORAGE_KEYS.language, locale);
}

function isBrowser() {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function isLocale(value: string | null): value is Locale {
  return value !== null && SUPPORTED_LOCALES.has(cast<Locale>(value));
}
