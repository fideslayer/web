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
import { trace } from "@opentelemetry/api";
import type { ReactNode } from "react";
import {
  getLoadedMessages,
  loadMessages,
  localeDirection,
  type Locale,
  type Messages,
  type TranslationKey,
} from "./locales";
import { persistLocale, readLocale } from "./locale-storage";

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
    void loadMessages(locale).then(
      (loaded) => {
        if (!cancelled) setMessages(loaded);
      },
      (error: unknown) => {
        if (cancelled) return;
        if (locale === "en") {
          reportLoadFailure(locale, error);
          return;
        }
        // Falls back to English when the chunk for the stored locale fails.
        void loadMessages("en").then(
          (fallback) => {
            if (cancelled) return;
            setLocaleState("en");
            setMessages(fallback);
          },
          (fallbackError: unknown) => {
            if (!cancelled) reportLoadFailure("en", fallbackError);
          },
        );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [locale, messages]);

  // Keeps the old language on screen until the next locale chunk arrives.
  const setLocale = useCallback((nextLocale: Locale) => {
    requestedLocale.current = nextLocale;
    setPendingLocale(nextLocale);
    void loadMessages(nextLocale).then(
      (loaded) => {
        if (requestedLocale.current !== nextLocale) return;
        setLocaleState(nextLocale);
        setMessages(loaded);
        setPendingLocale(null);
      },
      (error: unknown) => {
        if (requestedLocale.current !== nextLocale) return;
        setPendingLocale(null);
        reportLoadFailure(nextLocale, error);
      },
    );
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

function reportLoadFailure(locale: Locale, error: unknown) {
  const spanContext = trace.getActiveSpan()?.spanContext();
  console.error(
    {
      event: "translation_load_failure",
      locale,
      traceId: spanContext?.traceId,
      spanId: spanContext?.spanId,
    },
    error,
  );
}
