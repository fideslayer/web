import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: [
      "scripts/**/*.{test,spec}.{js,mjs,ts,tsx}",
      "src/**/*.{test,spec}.{js,mjs,ts,tsx}",
    ],
  },
});
