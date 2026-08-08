import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ErrorBoundary } from "./app/error-boundary";
import "@mantine/core/styles.css";
import "./agent/agent-assistant.css";
import "./agent/user-facing-agent-chat.css";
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

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Suspense fallback={null}>
        <LazyFidesThemeProvider>
          <I18nProvider>
            <App />
          </I18nProvider>
        </LazyFidesThemeProvider>
      </Suspense>
    </ErrorBoundary>
  </React.StrictMode>,
);
