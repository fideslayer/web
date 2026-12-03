// cspell:disable
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { LOCAL_STORAGE_KEYS } from "../localStorageKeys";
import {
  LOCALES,
  getLoadedMessages,
  isLocale,
  loadMessages,
  localeDirection,
  type Locale,
  type Messages,
  type TranslationKey,
} from "./locales";

export type { Locale, TranslationKey } from "./locales";

type TranslationVariables = Record<string, string>;

type I18nContextValue = {
  locale: Locale;
  pendingLocale: Locale | null;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, variables?: TranslationVariables) => string;
};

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
  const [messages, setMessages] = useState<Messages | undefined>(() =>
    getLoadedMessages(locale),
  );
  const [pendingLocale, setPendingLocale] = useState<Locale | null>(null);
  const requestedLocale = useRef<Locale | null>(null);

  // Loads the initial locale when it was not cached. setLocale loads before it switches.
  useEffect(() => {
    if (messages) return;
    let cancelled = false;
    void loadMessages(locale).then((loaded) => {
      if (!cancelled) setMessages(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [locale, messages]);

  // Keeps the old language on screen until the next locale chunk arrives.
  const setLocale = useCallback((nextLocale: Locale) => {
    requestedLocale.current = nextLocale;
    setPendingLocale(nextLocale);
    void loadMessages(nextLocale).then((loaded) => {
      if (requestedLocale.current !== nextLocale) return;
      setLocaleState(nextLocale);
      setMessages(loaded);
      setPendingLocale(null);
    });
  }, []);

  useEffect(() => {
    if (!messages) return;
    persistLocale(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = localeDirection(locale);
  }, [locale, messages]);

  const t = useCallback(
    (key: TranslationKey, variables: TranslationVariables = {}) =>
      messages ? formatTranslation(messages[key], variables) : key,
    [messages],
  );

  const value = useMemo(
    () => ({ locale, pendingLocale, setLocale, t }),
    [locale, pendingLocale, setLocale, t],
  );

  if (!messages) return null;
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

  for (const tag of window.navigator.languages) {
    const match = LOCALES.find((entry) =>
      tag.toLowerCase().startsWith(entry.code),
    );
    if (match) return match.code;
  }
  return "en";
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
