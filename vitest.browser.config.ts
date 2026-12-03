import { legacyNextAliases } from "./scripts/legacy-next-aliases";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: legacyNextAliases },
  plugins: [react()],
  optimizeDeps: { include: ["mermaid"] },
  test: {
    setupFiles: ["src/i18n/test-setup.ts"],
    // Pages in parallel files compete for focus, animation frames and CPU, which made focus and scroll tests flaky.
    fileParallelism: false,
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
