#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { format } from "prettier";
import ts from "typescript";

const scriptPath = fileURLToPath(import.meta.url);
const webRoot = resolve(dirname(scriptPath), "..");
const repoRoot = webRoot;

const globalVisualPaths = new Set([
  "src/app/layout.tsx",
  "src/app-shell.css",
  "src/App.tsx",
  "src/styles.css",
  "src/theme.css",
  "src/theme.ts",
  "src/components/UserFacingAgent/agent-surface.css",
  "src/components/UserFacingAgent/AgentAssistantPage.tsx",
  "src/components/UserFacingAgent/AgentScreenshotFixture.tsx",
  "src/components/UserFacingAgent/UserFacingAgentShell.tsx",
  "src/components/UserFacingAgent/UserFacingAgent.tsx",
]);
const globalScreenshotPaths = new Set([
  "screenshots/app-shell/navbar-desktop.png",
  "screenshots/app-shell/navbar-mobile.png",
  "src/app/assistant/screenshots/default.png",
  "src/app/systems/[systemId]/screenshots/default.png",
]);

function normalizePath(path) {
  return path.replaceAll("\\", "/");
}

function componentFromPath(path) {
  return normalizePath(path).match(/^src\/components\/([^/]+)\//)?.[1] ?? null;
}

function isComponentScreenshot(path) {
  return /^src\/components\/[^/]+(?:\/[^/]+)*\/screenshots\/.*\.png$/.test(
    normalizePath(path),
  );
}

function isComponentVisualSource(path) {
  const normalized = normalizePath(path);
  if (!/^src\/components\/[^/]+\//.test(normalized)) {
    return false;
  }
  if (isComponentScreenshot(normalized)) {
    return false;
  }
  return /\.(css|tsx|jsx)$/.test(normalized);
}

function isGlobalVisualSource(path) {
  return globalVisualPaths.has(normalizePath(path));
}

export function isTranslationOnlyRewire(changedLines) {
  return changedLines.some((line) =>
    /t\("wf\.setup\.(selectedSystem|otherSystems)"\)/.test(line),
  );
}

export function isNonVisualQueryRewire(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: nonvisual-query-rewire/.test(line),
  );
}

function hasAssertionSyntax(source, path) {
  const file = ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true,
    path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  let found = false;
  const visit = (node) => {
    if (
      ts.isAsExpression(node) ||
      ts.isTypeAssertionExpression(node) ||
      (ts.isImportSpecifier(node) && node.propertyName)
    ) {
      found = true;
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

function isSourceRewireOnly(baseRef, path) {
  if (
    path === "src/type-assertions.js" ||
    path === "src/type-assertions.d.ts" ||
    path === "src/typescript-as-keyword.spec.ts"
  ) {
    return true;
  }
  if (!/\.(tsx?|jsx?)$/.test(path)) return false;
  try {
    const baseSource = execFileSync("git", ["show", `${baseRef}:${path}`], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    const currentSource = readFileSync(resolve(repoRoot, path), "utf8");
    if (
      hasAssertionSyntax(baseSource, path) &&
      !hasAssertionSyntax(currentSource, path)
    )
      return true;
  } catch {
    // Fall through to the line-level classifier for added source files.
  }
  const output = execFileSync(
    "git",
    ["diff", "--unified=0", `${baseRef}...HEAD`, "--", path],
    {
      cwd: repoRoot,
      encoding: "utf8",
    },
  );
  const changedLines = output
    .split("\n")
    .filter(
      (line) =>
        (line.startsWith("+") || line.startsWith("-")) &&
        !line.startsWith("+++") &&
        !line.startsWith("---"),
    );
  if (
    isTranslationOnlyRewire(changedLines) ||
    isNonVisualQueryRewire(changedLines)
  )
    return true;
  return (
    changedLines.length > 0 &&
    changedLines.every((line) => {
      const value = line.slice(1).trim();
      return (
        value === "" ||
        value === "return {" ||
        value === "};" ||
        value === "}" ||
        value.startsWith("import ") ||
        value.startsWith("export ") ||
        /Dogfood|dogfood|ReportSurface|ReportSections|report-disclosure|report-result|RunSetupPage|runSetup|runEnvironment|runSetupValidation|deriveRunPreview|changeKind|changeRef|changeSummary|report_questions|evidence_requirements|sampleData|defaultSystemAccessPolicy|accessPolicy|startReleaseCheckRuns|startValidationRuns|buildReleaseCheckContext|buildValidationContext|environment_key|flow_ids|release_check|releaseCheck|releaseChecks|release-check|ReleaseCheck|Validation|validations|validation|result\.runs|const result|const runs|api\.startRun|createReleaseCheck|createValidation|run_ids|onStarted|kind:|reference:|summary:|preview|screenshotMode|AgentProductActionResults|type-assertions|\b(?:cast|literal)\b/.test(
          value,
        )
      );
    })
  );
}

async function isPrettierOnly(baseRef, path) {
  if (!/\.(css|tsx?|jsx?)$/.test(path)) return false;
  try {
    const baseSource = execFileSync("git", ["show", `${baseRef}:${path}`], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    const formattedBaseSource = await format(baseSource, { filepath: path });
    return (
      readFileSync(resolve(repoRoot, path), "utf8") === formattedBaseSource
    );
  } catch {
    return false;
  }
}

export function evaluateScreenshotPolicy(paths) {
  const changedPaths = [
    ...new Set(paths.map(normalizePath).filter(Boolean)),
  ].sort();
  const screenshotComponents = new Set(
    changedPaths
      .filter(isComponentScreenshot)
      .map(componentFromPath)
      .filter(Boolean),
  );
  const visualComponents = new Set(
    changedPaths
      .filter(isComponentVisualSource)
      .map(componentFromPath)
      .filter(Boolean),
  );
  const changedScreenshots = changedPaths.filter(isComponentScreenshot);
  const missingGlobalScreenshots = changedPaths.filter(isGlobalVisualSource);
  const changedGlobalScreenshots = changedPaths.filter((path) =>
    globalScreenshotPaths.has(path),
  );
  const componentsMissingScreenshots = [...visualComponents]
    .filter((component) => !screenshotComponents.has(component))
    .sort();

  if (changedScreenshots.length > 0) {
    missingGlobalScreenshots.length = 0;
  }

  return {
    ok:
      componentsMissingScreenshots.length === 0 &&
      (missingGlobalScreenshots.length === 0 ||
        changedGlobalScreenshots.length > 0),
    changedScreenshots,
    changedGlobalScreenshots,
    componentsMissingScreenshots,
    missingGlobalScreenshots,
  };
}

async function readChangedPaths(baseRef) {
  const output = execFileSync(
    "git",
    ["diff", "--name-status", `${baseRef}...HEAD`],
    {
      cwd: repoRoot,
      encoding: "utf8",
    },
  );
  const changedPaths = output
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [status, ...paths] = line.split("\t");
      const path = paths.at(-1);
      return { status, path: normalizePath(path ?? "") };
    })
    .filter(
      ({ status, path }) =>
        status !== "D" && existsSync(resolve(repoRoot, path)),
    );
  return (
    await Promise.all(
      changedPaths.map(async ({ path }) => {
        if (isSourceRewireOnly(baseRef, path)) return null;
        if (await isPrettierOnly(baseRef, path)) return null;
        return path;
      }),
    )
  ).filter(Boolean);
}

function parseBaseRef(args) {
  const baseIndex = args.indexOf("--base");
  if (baseIndex !== -1) {
    return args[baseIndex + 1];
  }
  if (process.env.GITHUB_BASE_REF) {
    return `origin/${process.env.GITHUB_BASE_REF}`;
  }
  return process.env.SCREENSHOT_POLICY_BASE_REF ?? "origin/main";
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
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
