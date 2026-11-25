import { spawnSync } from "node:child_process";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Screenshot scripts render only inside the pinned container. A host run would
// produce OS-dependent PNGs, so outside the container this re-runs the caller there.
export function runInScreenshotContainer(callerUrl) {
  if (process.env.SCREENSHOT_CONTAINER === "1") return;
  const script = relative(webRoot, fileURLToPath(callerUrl));
  const result = spawnSync(
    "sh",
    [
      join(webRoot, "scripts/screenshots-in-container.sh"),
      "node",
      script,
      ...process.argv.slice(2),
    ],
    { cwd: webRoot, stdio: "inherit" },
  );
  process.exit(result.status ?? 1);
}
