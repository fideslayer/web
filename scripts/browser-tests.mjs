import { spawnSync } from "node:child_process";
import { runInPinnedBrowser } from "./pinned-browser.mjs";

runInPinnedBrowser(import.meta.url);

const result = spawnSync(
  "pnpm",
  [
    "exec",
    "vitest",
    "run",
    "--config",
    "vitest.browser.config.ts",
    ...process.argv.slice(2),
  ],
  {
    stdio: "inherit",
    env: { ...process.env, VITE_DEV_AUTH_BYPASS: "true" },
  },
);
process.exit(result.status ?? 1);
