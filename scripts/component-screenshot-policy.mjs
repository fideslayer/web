#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pluginCoverageFailures } from "./screenshot-tooling/screenshot-paths.mjs";
import { runInPinnedBrowser } from "./pinned-browser/pinned-browser.mjs";
import { repoRoot } from "./component-screenshot-policy/paths.mjs";
import { evaluateScreenshotPolicy } from "./component-screenshot-policy/policy-evaluation.mjs";
import { readChangedPaths } from "./component-screenshot-policy/changed-paths.mjs";

export { isTypeOnlyRewire } from "./component-screenshot-policy/rewire/type-only-rewire.mjs";
export {
  isNonVisualNavigationRewire,
  isNonVisualPromptExtraction,
  isNonVisualQueryRewire,
  isStoryProviderOnly,
  isTranslationOnlyRewire,
} from "./component-screenshot-policy/rewire/rewire-markers.mjs";
export { isTypographyTokenMigrationOnly } from "./component-screenshot-policy/token-migrations/typography-token-migration.mjs";
export { isStrokeTokenMigrationOnly } from "./component-screenshot-policy/token-migrations/stroke-token-migration.mjs";
export { isControlTokenMigrationOnly } from "./component-screenshot-policy/token-migrations/control-token-migration.mjs";
export { isElevationTokenMigrationOnly } from "./component-screenshot-policy/token-migrations/elevation-token-migration.mjs";
export { isMotionTokenMigrationOnly } from "./component-screenshot-policy/token-migrations/motion-token-migration.mjs";
export { evaluateScreenshotPolicy } from "./component-screenshot-policy/policy-evaluation.mjs";

function parseBaseRef(args) {
  const baseIndex = args.indexOf("--base");
  if (baseIndex !== -1) {
    return args[baseIndex + 1];
  }
  if (process.env.GITHUB_BASE_REF) {
    return `origin/${process.env.GITHUB_BASE_REF}`;
  }
  return process.env.SCREENSHOT_POLICY_BASE_REF ?? "origin/develop";
}

function printFailure(result) {
  console.error("Component screenshots are stale or missing from this diff.");
  if (result.missingGlobalScreenshots.length > 0) {
    console.error(
      "Global visual files changed without any component screenshots:",
    );
    for (const path of result.missingGlobalScreenshots) {
      console.error(`- ${path}`);
    }
  }
  if (result.componentsMissingScreenshots.length > 0) {
    console.error("Components changed without matching screenshots:");
    for (const component of result.componentsMissingScreenshots) {
      console.error(`- ${component}`);
    }
  }
  console.error("Run: pnpm screenshots:components");
}

async function main() {
  const trackedPaths = execFileSync("git", ["ls-files", "-z"], {
    cwd: repoRoot,
    encoding: "utf8",
  })
    .split("\0")
    .filter((path) => path && existsSync(resolve(repoRoot, path)));
  const coverageFailures = pluginCoverageFailures(trackedPaths);
  if (coverageFailures.length > 0) {
    throw new Error(coverageFailures.join("\n"));
  }
  const baseRef = parseBaseRef(process.argv.slice(2));
  const result = evaluateScreenshotPolicy(await readChangedPaths(baseRef));
  if (!result.ok) {
    printFailure(result);
    process.exitCode = 1;
    return;
  }
  console.log(
    `component screenshot policy passed (${result.changedScreenshots.length} screenshot files changed)`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runInPinnedBrowser(import.meta.url);
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
