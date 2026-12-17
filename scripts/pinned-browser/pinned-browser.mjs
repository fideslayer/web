import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// Browser checks run only inside the pinned Playwright image, so every OS renders
// the same pixels. Outside the image this re-runs the caller there.
export function runInPinnedBrowser(callerUrl) {
  if (process.env.PINNED_BROWSER === "1") return;
  const script = relative(webRoot, fileURLToPath(callerUrl));
  const result = spawnSync(
    "sh",
    [
      join(webRoot, "scripts/pinned-browser/in-pinned-browser.sh"),
      "node",
      script,
      ...process.argv.slice(2),
    ],
    { cwd: webRoot, stdio: "inherit" },
  );
  process.exit(result.status ?? 1);
}
