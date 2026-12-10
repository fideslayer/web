import "@mantine/core/styles.css";
import "../design-system/build/css/themes.css";
import "@mantine/notifications/styles.css";
import "../src/components/UserFacingAgent/agent-surface.css";
import "../src/theme.css";
import "../src/styles.css";
import "../src/app-error-boundary.css";
import "../src/app-not-found.css";
import "../src/app-not-found-art.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SESSION_HINT_SCRIPT } from "../src/next/session-hint-script";
import { ApplicationClient } from "./ApplicationClient";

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
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SESSION_HINT_SCRIPT }} />
      </head>
      <body>
        <ApplicationClient>{children}</ApplicationClient>
      </body>
    </html>
  );
}
