import { Notifications } from "@mantine/notifications";
import { QueryClientProvider } from "@tanstack/react-query";
import { lazy, StrictMode, Suspense, useEffect } from "react";
import { Provider } from "react-redux";
import App from "../App";
import { ErrorBoundary } from "../app/error-boundary";
import { queryClient } from "../app/queryClient";
import { store } from "../app/store";
import { I18nProvider } from "../i18n";
import { initializeBrowserTelemetry } from "../observability";
import { initializeThemeMode } from "../theme";

const LazyFidesThemeProvider = lazy(async () => {
  const { FidesThemeProvider } = await import("../ui/FidesThemeProvider");
  return { default: FidesThemeProvider };
});

export default function LegacyApp() {
  useEffect(() => {
    initializeBrowserTelemetry();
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
                  <App />
                </I18nProvider>
              </QueryClientProvider>
            </Provider>
          </LazyFidesThemeProvider>
        </Suspense>
      </ErrorBoundary>
    </StrictMode>
  );
}
