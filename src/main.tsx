import { QueryClientProvider } from "@tanstack/react-query";
import { Notifications } from "@mantine/notifications";
import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { queryClient } from "./app/queryClient";
import { ErrorBoundary } from "./app/error-boundary";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "./components/UserFacingAgent/agent-surface.css";
import "./theme.css";
import "./styles.css";
import "./app-error-boundary.css";
import { I18nProvider } from "./i18n";
import { initializeBrowserTelemetry } from "./observability";
import { initializeThemeMode } from "./theme";

initializeBrowserTelemetry();
initializeThemeMode();

const LazyFidesThemeProvider = lazy(async () => {
  const { FidesThemeProvider } = await import("./ui/FidesThemeProvider");
  return { default: FidesThemeProvider };
});

const root = document.querySelector("#root");
if (!root) throw new Error("Root element not found");

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Suspense fallback={null}>
        <LazyFidesThemeProvider>
          <QueryClientProvider client={queryClient}>
            <I18nProvider>
              <Notifications />
              <App />
            </I18nProvider>
          </QueryClientProvider>
        </LazyFidesThemeProvider>
      </Suspense>
    </ErrorBoundary>
  </React.StrictMode>,
);
