import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import { legacyNextAliases } from "./scripts/legacy-next-aliases";

export default defineConfig({
  resolve: { alias: legacyNextAliases },
  plugins: [react()],
  optimizeDeps: { include: ["mermaid"] },
  test: {
    // Pages in parallel files compete for focus, animation frames and CPU, which made focus and scroll tests flaky.
    fileParallelism: false,
    include: ["src/**/*.browser.{test,spec}.{ts,tsx}"],
    setupFiles: ["src/i18n/registration/register-all-translations.ts"],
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
