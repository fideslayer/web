import "@mantine/core/styles.css";
import "../design-system/build/css/themes.css";
import "@mantine/notifications/styles.css";
import "../src/components/UserFacingAgent/styles/agent-surface.css";
import "../src/theme.css";
import "../src/styles.css";
import "../src/error-screens/app-error-boundary.css";
import "../src/error-screens/app-not-found.css";
import "../src/error-screens/app-not-found-rtl.css";
import "../src/error-screens/app-not-found-art.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { ApplicationClient } from "./ApplicationClient";

// Render per request: server HTML reads the container env, as /config.js does, so prerendered HTML cannot hydrate against other values.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FidesLayer",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-theme="dark">
      <head>
        {/* Runtime settings must run before the app script reads them. */}
        <script src="/runtime-config.js" />
      </head>
      <body>
        <Script src="/config.js" strategy="beforeInteractive" />
        <ApplicationClient>{children}</ApplicationClient>
      </body>
    </html>
  );
}
