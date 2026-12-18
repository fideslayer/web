/* eslint-disable i18next/no-literal-string */
import {
  ErrorBoundary as ReactErrorBoundary,
  getErrorMessage,
  type FallbackProps,
} from "react-error-boundary";
import type { ErrorInfo, ReactNode } from "react";
import { viteMode } from "../../env";

interface ErrorBoundaryProperties {
  children: ReactNode;
  onError?: (error: unknown, errorInfo: ErrorInfo) => void;
}

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const isDevelopment = viteMode === "development";
  const message =
    getErrorMessage(error) ?? "An unexpected error interrupted the workspace.";

  return (
    <main
      className="error-boundary-screen"
      aria-labelledby="error-boundary-title"
    >
      <section className="error-boundary-card" role="alert">
        <p className="error-boundary-eyebrow">FidesLayer workspace</p>
        <h1 id="error-boundary-title">Something went wrong</h1>
        <p className="error-boundary-copy">
          The workspace could not finish rendering. Try recovering the current
          view, or reload the app if the problem continues.
        </p>
        <div className="error-boundary-actions">
          <button type="button" onClick={resetErrorBoundary}>
            Try again
          </button>
          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              globalThis.location.reload();
            }}
          >
            Reload app
          </button>
        </div>
        {isDevelopment ? (
          <details className="error-boundary-details">
            <summary>Technical details</summary>
            <pre>{message}</pre>
          </details>
        ) : null}
      </section>
    </main>
  );
}

export function ErrorBoundary({ children, onError }: ErrorBoundaryProperties) {
  return (
    <ReactErrorBoundary
      fallbackRender={ErrorFallback}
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
