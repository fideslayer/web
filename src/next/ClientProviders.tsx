import { Notifications } from "@mantine/notifications";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode, Suspense, lazy, useEffect, type ReactNode } from "react";
import { Provider } from "react-redux";
import { ErrorBoundary } from "../app/error-pages/error-boundary";
import { queryClient } from "../app/queries/queryClient";
import { store } from "../app/store";
import { I18nProvider } from "../i18n";
import {
  initializeBrowserTelemetry,
  whenPageIsIdle,
} from "../observability/observability";
import { logFailedRequests } from "../observability/request-failure-log";
import { initializeProductAnalytics } from "../product-analytics/product-analytics";
import { initializeThemeMode } from "../theme-mode/theme";

const LazyFidesThemeProvider = lazy(async () => {
  const { FidesThemeProvider } = await import("../ui/FidesThemeProvider");
  return { default: FidesThemeProvider };
});

// At module scope: before the first request, and before the tracer wraps fetch.
if (globalThis.window !== undefined) logFailedRequests();

export function ClientProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    initializeBrowserTelemetry();
    // Wrapped: requestIdleCallback would pass a deadline object as the config argument.
    whenPageIsIdle(() => {
      initializeProductAnalytics();
    });
    initializeThemeMode();
  }, []);

  return (
    <StrictMode>
      <ErrorBoundary>
        <Suspense fallback={null}>
          <LazyFidesThemeProvider>
            <Provider store={store}>
              <QueryClientProvider client={queryClient}>
                <I18nProvider>
                  <Notifications />
                  {children}
                </I18nProvider>
              </QueryClientProvider>
            </Provider>
          </LazyFidesThemeProvider>
        </Suspense>
      </ErrorBoundary>
    </StrictMode>
  );
}
