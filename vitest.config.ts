import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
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
