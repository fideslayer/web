import { Links, Meta, Scripts, ScrollRestoration } from "react-router";
import App from "./App";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "./components/UserFacingAgent/agent-surface.css";
import "./theme.css";
import "./styles.css";
import "./app-error-boundary.css";
import { ErrorBoundary } from "./app/error-boundary";
import { initializeBrowserTelemetry } from "./observability";
import { initializeThemeMode } from "./theme";

initializeBrowserTelemetry();
initializeThemeMode();

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* eslint-disable-next-line i18next/no-literal-string -- root metadata renders before i18n. */}
        <title>FidesLayer</title>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}
