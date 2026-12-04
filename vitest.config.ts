import { homedir } from "node:os";
import { legacyNextAliases } from "./scripts/legacy-next-aliases";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: legacyNextAliases },
  test: {
    // Chromium tests launch from this writable path, filled by the pretest script.
    env: { PLAYWRIGHT_BROWSERS_PATH: `${homedir()}/.cache/ms-playwright` },
    include: [
      "scripts/**/*.{test,spec}.{js,mjs,ts,tsx}",
      "src/**/*.{test,spec}.{js,mjs,ts,tsx}",
    ],
    exclude: ["src/**/*.browser.{test,spec}.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
    },
  },
});
