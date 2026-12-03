import {
  ErrorBoundary as ReactErrorBoundary,
  getErrorMessage,
  type FallbackProps,
} from "react-error-boundary";
import { useEffect, useState, type ErrorInfo, type ReactNode } from "react";
import { RefreshCw, RotateCcw } from "lucide-react";
import { viteMode } from "../env";
import { readLocale } from "../i18n/locale-storage";
import {
  getLoadedMessages,
  loadMessages,
  type Messages,
} from "../i18n/locales";

interface ErrorBoundaryProperties {
  children: ReactNode;
  onError?: (error: unknown, errorInfo: ErrorInfo) => void;
}

// shortcut: English only when no locale chunk can load (offline); the chunks hold every other string.
const OFFLINE_FALLBACK = { retry: "Try again", reload: "Reload app" } as const;

// This boundary renders outside I18nProvider, so it reads the stored locale directly.
function useFallbackMessages(): { messages?: Messages; failed: boolean } {
  const locale = readLocale();
  const [messages, setMessages] = useState(
    () => getLoadedMessages(locale) ?? getLoadedMessages("en"),
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!messages) {
      loadMessages(locale)
        .catch(async () => loadMessages("en"))
        .then((loaded) => {
          if (!cancelled) setMessages(loaded);
        })
        .catch((error: unknown) => {
          console.error("Failed to load the fallback translations.", error);
          if (!cancelled) setFailed(true);
        });
    }
    return () => {
      cancelled = true;
    };
  }, [locale, messages]);

  return { messages, failed };
}

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const { messages, failed } = useFallbackMessages();
  if (!messages)
    return failed ? <OfflineFallback onRetry={resetErrorBoundary} /> : null;

  const isDevelopment = viteMode === "development";
  const message =
    getErrorMessage(error) ?? messages["app.error.fallbackMessage"];

  return (
    <main
      className="error-boundary-screen"
      aria-labelledby="error-boundary-title"
    >
      <section className="error-boundary-card" role="alert">
        <p className="error-boundary-eyebrow">
          {messages["app.error.eyebrow"]}
        </p>
        <h1 id="error-boundary-title">{messages["app.error.title"]}</h1>
        <p className="error-boundary-copy">{messages["app.error.copy"]}</p>
        <div className="error-boundary-actions">
          <button type="button" onClick={resetErrorBoundary}>
            {messages["app.error.retry"]}
          </button>
          <ReloadButton label={messages["app.error.reload"]} />
        </div>
        {isDevelopment ? (
          <details className="error-boundary-details">
            <summary>{messages["app.error.details"]}</summary>
            <pre>{message}</pre>
          </details>
        ) : null}
      </section>
    </main>
  );
}

// Used only when no locale chunk loads, so the buttons still work offline.
function OfflineFallback({ onRetry }: { onRetry: () => void }) {
  return (
    <main
      className="error-boundary-screen"
      aria-labelledby="error-boundary-title"
    >
      <section className="error-boundary-card" role="alert" lang="en">
        <div className="error-boundary-actions">
          <button type="button" onClick={onRetry}>
            <RotateCcw aria-hidden="true" size={16} />
            {OFFLINE_FALLBACK.retry}
          </button>
          <ReloadButton label={OFFLINE_FALLBACK.reload} />
        </div>
      </section>
    </main>
  );
}

function ReloadButton({ label }: { label: string }) {
  return (
    <button
      className="secondary-button"
      type="button"
      onClick={() => {
        globalThis.location.reload();
      }}
    >
      <RefreshCw aria-hidden="true" size={16} />
      {label}
    </button>
  );
}

export function ErrorBoundary({ children, onError }: ErrorBoundaryProperties) {
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      onError={(error, errorInfo) => {
        console.error(
          "FidesLayer encountered an unrecoverable UI error",
          error,
          errorInfo,
        );
        onError?.(error, errorInfo);
      }}
    >
      {children}
    </ReactErrorBoundary>
  );
}
