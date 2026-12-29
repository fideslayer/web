import { homedir } from "node:os";
import react from "@vitejs/plugin-react";
import { legacyNextAliases } from "./scripts/legacy-next-aliases";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: legacyNextAliases },
  plugins: [react()],
  test: {
    // A Nix store browser path is read-only and pins another Playwright
    // revision, so tests use the writable cache that pretest fills instead.
    env: process.env.PLAYWRIGHT_BROWSERS_PATH?.startsWith("/nix/store/")
      ? { PLAYWRIGHT_BROWSERS_PATH: `${homedir()}/.cache/ms-playwright` }
      : {},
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
