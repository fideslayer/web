import { legacyNextAliases } from "./scripts/legacy-next-aliases";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: legacyNextAliases },
  plugins: [react()],
  optimizeDeps: {
    include: [
      "mermaid",
      "@mantine/notifications",
      "@opentelemetry/context-zone",
      "@opentelemetry/instrumentation",
      "@opentelemetry/instrumentation-document-load",
      "@opentelemetry/instrumentation-fetch",
      "@opentelemetry/instrumentation-xml-http-request",
      "@opentelemetry/resources",
      "@opentelemetry/sdk-trace-web",
      "@opentelemetry/exporter-trace-otlp-http",
      "react-error-boundary",
      "react-resizable-panels",
    ],
  },
  test: {
    include: ["src/**/*.browser.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      reportsDirectory: "coverage/browser",
    },
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
    },
  },
});
