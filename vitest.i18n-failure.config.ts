import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";
import { legacyNextAliases } from "./scripts/legacy-next-aliases";

// Separate from vitest.browser.config.ts: that config preloads every locale,
// so a failing locale chunk cannot be simulated there.
export default defineConfig({
  resolve: { alias: legacyNextAliases },
  plugins: [react()],
  test: {
    include: ["src/i18n/index.failure.browser.test.tsx"],
    setupFiles: [],
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
    },
  },
});
