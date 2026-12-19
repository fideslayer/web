import { spawnSync } from "node:child_process";
import { runInPinnedBrowser } from "./pinned-browser.mjs";

runInPinnedBrowser(import.meta.url);

// vitest.browser.config.ts preloads every locale, so the translation load
// failure tests need their own config: vitest.i18n-failure.config.ts.
const configs = ["vitest.browser.config.ts", "vitest.i18n-failure.config.ts"];

for (const [index, config] of configs.entries()) {
  const result = spawnSync(
    "pnpm",
    [
      "exec",
      "vitest",
      "run",
      "--config",
      config,
      ...(index === 0 ? process.argv.slice(2) : []),
    ],
    {
      stdio: "inherit",
      env: { ...process.env, VITE_DEV_AUTH_BYPASS: "true" },
    },
  );
  if (result.status !== 0) process.exit(result.status ?? 1);
}
