import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const outputRoot = mkdtempSync(join(tmpdir(), "fideslayer-component-screenshots-"));

function run(args, env = {}) {
  const result = spawnSync(pnpm, args, {
    env: { ...process.env, ...env },
    stdio: "inherit",
  });

  if (result.error) {
    console.error(`Failed to run pnpm ${args.join(" ")}: ${result.error.message}`);
    process.exitCode = 1;
    return false;
  }

  if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
    return false;
  }

  return true;
}

try {
  if (!run(["screenshots:components"], { SCREENSHOT_OUTPUT_ROOT: outputRoot })) {
    process.exit(process.exitCode ?? 1);
  }

  if (!run(["screenshots:components:check"])) {
    process.exit(process.exitCode ?? 1);
  }

  if (!run(["screenshots:components:coverage"])) {
    process.exit(process.exitCode ?? 1);
  }
} finally {
  rmSync(outputRoot, { force: true, recursive: true });
}
