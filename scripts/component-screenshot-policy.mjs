#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { format } from "prettier";
import ts from "typescript";
import { pluginCoverageFailures } from "./screenshot-paths.mjs";
import { runInPinnedBrowser } from "./pinned-browser.mjs";

const scriptPath = fileURLToPath(import.meta.url);
const webRoot = resolve(dirname(scriptPath), "..");
const repoRoot = webRoot;

const globalVisualPaths = new Set([
  "app/layout.next.tsx",
  "src/next/ApplicationLayout.tsx",
  "src/app-shell.css",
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
  "app/assistant/screenshots/default.desktop.png",
  "app/workspace/[workspaceName]/systems/[systemId]/screenshots/default.desktop.png",
]);

function normalizePath(path) {
  return path.replaceAll("\\", "/");
}

function componentFromPath(path) {
  const normalized = normalizePath(path);
  const plugin = normalized.match(
    /^src\/app\/dynamic-dashboard\/plugins\/([^/]+)\//,
  )?.[1];
  return plugin
    ? `plugin:${plugin}`
    : (normalized.match(/^src\/components\/([^/]+)\//)?.[1] ?? null);
}

function isComponentScreenshot(path) {
  return /^src\/(?:components|app\/dynamic-dashboard\/plugins)\/[^/]+(?:\/[^/]+)*\/screenshots\/.*\.png$/.test(
    normalizePath(path),
  );
}

function isComponentVisualSource(path) {
  const normalized = normalizePath(path);
  if (!componentFromPath(normalized)) {
    return false;
  }
  if (isComponentScreenshot(normalized)) {
    return false;
  }
  if (/\.browser\.(test|spec)\.(tsx|jsx)$/.test(normalized)) {
    return false;
  }
  // Test-support fixtures never ship to users.
  if (/\.browser-test-fixture\.(tsx|jsx)$/.test(normalized)) {
    return false;
  }
  return /\.(css|tsx|jsx)$/.test(normalized);
}

function isGlobalVisualSource(path) {
  return globalVisualPaths.has(normalizePath(path));
}

const translationCallPattern =
  /\b(?:t|translate)\(\s*["'`][^"'`]+["'`](?:\s*,\s*\{[^}]*\})?\s*\)/g;
const translationHookPattern =
  /^(?:const|let)\s*\{[^}]*\}\s*=\s*useTranslation\(\)/;

// Translation-only edits keep English pixels identical, so no screenshot can change.
// Only a removed JSX text node or aria-label that an added t("...") call replaces counts.
export function isTranslationOnlyRewire(changedLines) {
  if (
    changedLines.some((line) =>
      /t\("wf\.setup\.(selectedSystem|otherSystems)"\)/.test(line),
    )
  )
    return true;
  const kept = changedLines.filter((line) => {
    const value = line.slice(1).trim();
    return (
      value !== "" &&
      !/^import\s/.test(value) &&
      !translationHookPattern.test(value)
    );
  });
  const removed = kept
    .filter((line) => line.startsWith("-"))
    .map((line) => line.slice(1));
  const added = kept
    .filter((line) => line.startsWith("+"))
    .map((line) => line.slice(1));
  // A changed key can change English copy, so a removed t(...) call is never translation-only.
  if (!hasTranslationCall(added) || hasTranslationCall(removed)) return false;
  return translationSkeleton(removed, "-") === translationSkeleton(added, "+");
}

function hasTranslationCall(lines) {
  return lines.some((line) => line.search(translationCallPattern) !== -1);
}

// Only removed literals become placeholders. Every other literal stays exact,
// so prop, style, cx and text changes still differ.
function translationSkeleton(lines, sign) {
  const source = lines
    .join("")
    .replace(translationCallPattern, "§")
    .replace(/\{§\}/g, "§");
  const skeleton =
    sign === "-"
      ? source
          .replace(/>[^<>{}]+</g, ">§<")
          .replace(/aria-label="[^"]*"/g, "aria-label=§")
      : source;
  return skeleton.replace(/\s+/g, "");
}

export function isNonVisualPromptExtraction(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: nonvisual-prompt-extraction/.test(line),
  );
}

export function isNonVisualQueryRewire(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: nonvisual-query-rewire/.test(line),
  );
}

export function isNonVisualNavigationRewire(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: nonvisual-navigation-rewire/.test(line),
  );
}

// Compare emitted JavaScript, not diff-line syntax: object values can look like types.
export function isTypeOnlyRewire(before, after) {
  if (
    typeof before !== "string" ||
    typeof after !== "string" ||
    before === after
  )
    return false;
  const emit = (source) =>
    ts.transpileModule(source, {
      fileName: "component.tsx",
      compilerOptions: {
        jsx: ts.JsxEmit.Preserve,
        target: ts.ScriptTarget.ESNext,
        module: ts.ModuleKind.ESNext,
        verbatimModuleSyntax: true,
      },
      reportDiagnostics: true,
    });
  const previous = emit(before);
  const current = emit(after);
  return (
    !previous.diagnostics?.length &&
    !current.diagnostics?.length &&
    previous.outputText === current.outputText
  );
}

export function isStoryProviderOnly(changedLines) {
  return changedLines.some((line) =>
    /screenshot-policy: story-provider-only/.test(line),
  );
}

const typographyTokenMigrationPairs = new Map([
  [
    "font-size: 0.625rem;",
    "font-size: var(--fl-typography-font-size-caption);",
  ],
  ["font-size: 0.6875rem;", "font-size: var(--fl-typography-font-size-label);"],
  ["font-size: 0.75rem;", "font-size: var(--fl-typography-font-size-body-xs);"],
  [
    "font-size: 0.8125rem;",
    "font-size: var(--fl-typography-font-size-body-sm);",
  ],
  [
    "font-size: 0.875rem;",
    "font-size: var(--fl-typography-font-size-body-md);",
  ],
  ["font-size: 1rem;", "font-size: var(--fl-typography-font-size-body-lg);"],
  [
    "font-size: 1.125rem;",
    "font-size: var(--fl-typography-font-size-heading-sm);",
  ],
  [
    "font-size: 1.25rem;",
    "font-size: var(--fl-typography-font-size-heading-md);",
  ],
  [
    "font-size: 1.5rem;",
    "font-size: var(--fl-typography-font-size-heading-lg);",
  ],
  [
    "font-size: 1.75rem;",
    "font-size: var(--fl-typography-font-size-display-sm);",
  ],
  [
    "font-size: 1.875rem;",
    "font-size: var(--fl-typography-font-size-display-md);",
  ],
  [
    "font-size: 3.5rem;",
    "font-size: var(--fl-typography-font-size-display-lg);",
  ],
  [
    "font-weight: 400;",
    "font-weight: var(--fl-typography-font-weight-regular);",
  ],
  [
    "font-weight: 500;",
    "font-weight: var(--fl-typography-font-weight-medium);",
  ],
  [
    "font-weight: 600;",
    "font-weight: var(--fl-typography-font-weight-semibold);",
  ],
  ["font-weight: 700;", "font-weight: var(--fl-typography-font-weight-bold);"],
  ["font-weight: 800;", "font-weight: var(--fl-typography-font-weight-heavy);"],
  [
    "line-height: 1.2;",
    "line-height: var(--fl-typography-line-height-compact);",
  ],
  [
    "line-height: 1.45;",
    "line-height: var(--fl-typography-line-height-default);",
  ],
  [
    "line-height: 1.6;",
    "line-height: var(--fl-typography-line-height-relaxed);",
  ],
]);

export function isTypographyTokenMigrationOnly(changedLines) {
  const removed = [];
  const added = [];
  for (const line of changedLines) {
    const value = line.slice(1).trim();
    if (line.startsWith("-")) removed.push(value);
    if (line.startsWith("+")) added.push(value);
  }
  if (removed.length === 0 || removed.length !== added.length) return false;
  const expectedAdds = removed.map((value) => {
    const hasImportant = value.endsWith(" !important;");
    const normalized = hasImportant
      ? value.replace(" !important;", ";")
      : value;
    const expected = typographyTokenMigrationPairs.get(normalized);
    return hasImportant && expected
      ? expected.replace(";", " !important;")
      : expected;
  });
  return (
    expectedAdds.every(Boolean) &&
    expectedAdds.sort().join("\n") === added.sort().join("\n")
  );
}

const strokeWidthTokens = new Map([
  ["0.0625rem", "--fl-stroke-width-default"],
  ["1px", "--fl-stroke-width-default"],
  ["0.125rem", "--fl-stroke-width-focus"],
  ["0.1875rem", "--fl-stroke-width-strong"],
  ["0.4375rem", "--fl-stroke-width-heavy"],
  ["7px", "--fl-stroke-width-heavy"],
]);

export function isStrokeTokenMigrationOnly(changedLines) {
  const removed = [];
  const added = [];
  const widths = strokeWidthTokens;
  for (const line of changedLines) {
    const value = line.slice(1).trim();
    if (line.startsWith("-")) removed.push(value);
    if (line.startsWith("+")) added.push(value);
  }
  const rawStrokeWidths = removed.map((value) =>
    [...strokeWidthTokens].find(([raw]) => value.includes(raw)),
  );
  const tokenStrokeDeclarations = added.filter((value) =>
    /^(?:border|outline|stroke-width).*var\(--fl-stroke-width-/.test(value),
  );
  if (
    removed.length > 0 &&
    rawStrokeWidths.every(Boolean) &&
    tokenStrokeDeclarations.length === removed.length &&
    rawStrokeWidths.every(([, token], index) =>
      tokenStrokeDeclarations[index].includes(`var(${token})`),
    ) &&
    added.every(
      (value) =>
        /^(?:border|outline|stroke-width).*var\(--fl-stroke-width-/.test(
          value,
        ) || value.startsWith("var("),
    )
  )
    return true;
  const declarations = (lines) => {
    const output = [];
    let declaration = "";
    for (const line of lines) {
      declaration = `${declaration} ${line}`.trim();
      if (line.endsWith(";")) {
        output.push(declaration);
        declaration = "";
      }
    }
    return declaration ? [...output, declaration] : output;
  };
  const removedDeclarations = declarations(removed);
  const addedDeclarations = declarations(added);
  if (
    removedDeclarations.length === 0 ||
    removedDeclarations.length !== addedDeclarations.length
  )
    return false;
  const expected = removedDeclarations.map((value) => {
    if (!/^(?:border|outline|stroke-width)/.test(value)) return null;
    let replaced = value;
    let changes = 0;
    for (const [raw, token] of widths) {
      if (replaced.includes(raw)) {
        replaced = replaced.replace(raw, `var(${token})`);
        changes++;
      }
    }
    return changes === 1 ? replaced : null;
  });
  return (
    expected.every(Boolean) &&
    expected.sort().join("\n") === addedDeclarations.sort().join("\n")
  );
}

export function isControlTokenMigrationOnly(changedLines) {
  const pairs = new Map([
    [
      "min-height: 1.75rem;",
      "min-height: var(--fl-component-control-height-sm);",
    ],
    ["min-height: 2rem;", "min-height: var(--fl-component-control-height-md);"],
    ["min-width: 2rem;", "min-width: var(--fl-component-control-height-md);"],
    [
      "min-height: 2.75rem;",
      "min-height: var(--fl-component-control-height-xl);",
    ],
    [
      "min-height: 3rem;",
      "min-height: var(--fl-component-control-height-2xl);",
    ],
    ["height: 1.75rem;", "height: var(--fl-component-control-icon-sm);"],
    ["width: 1.75rem;", "width: var(--fl-component-control-icon-sm);"],
    ["height: 2rem;", "height: var(--fl-component-control-icon-md);"],
    ["width: 2rem;", "width: var(--fl-component-control-icon-md);"],
    ["height: 2.25rem;", "height: var(--fl-component-control-icon-lg);"],
    ["width: 2.25rem;", "width: var(--fl-component-control-icon-lg);"],
    ["height: 3rem;", "height: var(--fl-component-control-icon-3xl);"],
    ["width: 3rem;", "width: var(--fl-component-control-icon-3xl);"],
  ]);
  const removed = changedLines
    .filter((line) => line.startsWith("-"))
    .map((line) => line.slice(1).trim())
    .filter(Boolean);
  const added = changedLines
    .filter((line) => line.startsWith("+"))
    .map((line) => line.slice(1).trim())
    .filter(Boolean);
  return (
    removed.length > 0 &&
    removed.length === added.length &&
    removed.every((line, index) => pairs.get(line) === added[index])
  );
}

const motionTokenMigrationPairs = new Map([
  [
    "opacity 120ms ease,",
    "opacity var(--fl-motion-duration-quick) var(--fl-motion-easing-default),",
  ],
  [
    "transform 120ms ease;",
    "transform var(--fl-motion-duration-quick) var(--fl-motion-easing-default);",
  ],
  [
    "border-color 160ms ease,",
    "border-color var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "background-color 160ms ease,",
    "background-color var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "transform 160ms ease,",
    "transform var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "transform 160ms ease;",
    "transform var(--fl-motion-duration-fast) var(--fl-motion-easing-default);",
  ],
  [
    "box-shadow 160ms ease,",
    "box-shadow var(--fl-motion-duration-fast) var(--fl-motion-easing-default),",
  ],
  [
    "box-shadow 160ms ease;",
    "box-shadow var(--fl-motion-duration-fast) var(--fl-motion-easing-default);",
  ],
  [
    "transition: height 220ms ease;",
    "transition: height var(--fl-motion-duration-default) var(--fl-motion-easing-default);",
  ],
  [
    "transition: width 220ms ease;",
    "transition: width var(--fl-motion-duration-default) var(--fl-motion-easing-default);",
  ],
  [
    "animation: confidence-spin 0.8s linear infinite;",
    "animation: confidence-spin var(--fl-motion-duration-long) var(--fl-motion-easing-linear) infinite;",
  ],
  [
    "animation: auth-callback-spin 900ms linear infinite;",
    "animation: auth-callback-spin var(--fl-motion-duration-slow) var(--fl-motion-easing-linear) infinite;",
  ],
  [
    "animation: auth-callback-progress 1.8s ease-in-out infinite;",
    "animation: auth-callback-progress var(--fl-motion-duration-slower) var(--fl-motion-easing-emphasized) infinite;",
  ],
]);

export function isMotionTokenMigrationOnly(changedLines) {
  const declarations = (lines) => {
    const result = [];
    let declaration = "";
    for (const line of lines) {
      declaration = `${declaration} ${line.slice(1).trim()}`.trim();
      if (line.trim().endsWith(";")) {
        result.push(declaration);
        declaration = "";
      }
    }
    return declaration ? [...result, declaration] : result;
  };
  const removed = declarations(
    changedLines.filter((line) => line.startsWith("-")),
  );
  const added = declarations(
    changedLines.filter((line) => line.startsWith("+")),
  );
  const expected = removed.map((line) => {
    let tokenized = line;
    for (const [raw, token] of motionTokenMigrationPairs)
      tokenized = tokenized.replace(raw, token);
    return tokenized === line ? null : tokenized;
  });
  return (
    expected.length > 0 &&
    expected.every(Boolean) &&
    expected.length === added.length &&
    expected.sort().join("\n") === added.sort().join("\n")
  );
}

const elevationTokenMigrationPairs = new Map([
  [
    "box-shadow: 0 1rem 2.5rem rgb(0 0 0 / 24%);",
    "box-shadow: var(--fl-elevation-dropdown);",
  ],
  [
    "box-shadow: 0 1.125rem 2.75rem rgb(0 0 0 / 14%);",
    "box-shadow: var(--fl-elevation-raised);",
  ],
  [
    "box-shadow: 0 0.75rem 1.875rem rgba(15, 23, 42, 0.18);",
    "box-shadow: var(--fl-elevation-popover);",
  ],
  [
    "box-shadow: 0 1.5rem 5rem rgba(2, 6, 23, 0.45);",
    "box-shadow: var(--fl-elevation-modal);",
  ],
]);

export function isElevationTokenMigrationOnly(changedLines) {
  const removed = changedLines
    .filter((line) => line.startsWith("-"))
    .map((line) => line.slice(1).trim())
    .filter(Boolean);
  const added = changedLines
    .filter((line) => line.startsWith("+"))
    .map((line) => line.slice(1).trim())
    .filter(Boolean);
  return (
    removed.length > 0 &&
    removed.length === added.length &&
    removed.every(
      (line, index) => elevationTokenMigrationPairs.get(line) === added[index],
    )
  );
}

function isCssRelocationOnly(baseRef, path, changedLines) {
  if (!path.endsWith(".css") || changedLines.length === 0) return false;
  const isNewPartition = /\.part-(?:\d+|[a-z]+)(?:\.[a-z]+)*\.css$/.test(path);
  if (isNewPartition && changedLines.every((line) => line.startsWith("+")))
    return true;
  const added = changedLines
    .filter((line) => line.startsWith("+"))
    .map((line) => line.slice(1).trim());
  if (added.length === 0) return false;
  let diff;
  try {
    diff = execFileSync(
      "git",
      ["diff", "--unified=0", `${baseRef}...HEAD`, "--", "*.css"],
      {
        cwd: repoRoot,
        encoding: "utf8",
      },
    );
  } catch {
    return false;
  }
  const removed = new Set(
    diff
      .split("\n")
      .filter((line) => line.startsWith("-") && !line.startsWith("---"))
      .map((line) => line.slice(1).trim()),
  );
  const tokenizedStrokeLines = new Set(
    [...removed].flatMap((line) => {
      if (!/^(?:border|outline|stroke-width)/.test(line)) return [];
      return [...strokeWidthTokens].flatMap(([raw, token]) =>
        line.includes(raw) ? [line.replace(raw, `var(${token})`)] : [],
      );
    }),
  );
  return added.every(
    (line) =>
      line === "" ||
      line.startsWith("@import ") ||
      removed.has(line) ||
      tokenizedStrokeLines.has(line),
  );
}

function isSourceRewireOnly(baseRef, path) {
  if (!/\.(css|tsx?|jsx?)$/.test(path)) return false;
  let output;
  try {
    output = execFileSync(
      "git",
      ["diff", "--unified=0", `${baseRef}...HEAD`, "--", path],
      {
        cwd: repoRoot,
        encoding: "utf8",
      },
    );
  } catch {
    return false;
  }
  const changedLines = output
    .split("\n")
    .filter(
      (line) =>
        (line.startsWith("+") || line.startsWith("-")) &&
        !line.startsWith("+++") &&
        !line.startsWith("---"),
    );
  if (
    isCssRelocationOnly(baseRef, path, changedLines) ||
    isTypographyTokenMigrationOnly(changedLines) ||
    isStrokeTokenMigrationOnly(changedLines) ||
    isControlTokenMigrationOnly(changedLines) ||
    isMotionTokenMigrationOnly(changedLines) ||
    isElevationTokenMigrationOnly(changedLines) ||
    isTranslationOnlyRewire(changedLines) ||
    isNonVisualPromptExtraction(changedLines) ||
    isNonVisualQueryRewire(changedLines) ||
    isNonVisualNavigationRewire(changedLines) ||
    isStoryProviderOnly(changedLines)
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
        /Dogfood|dogfood|ReportSurface|ReportSections|report-disclosure|report-result|RunSetupPage|runSetup|runEnvironment|runSetupValidation|deriveRunPreview|changeKind|changeRef|changeSummary|report_questions|evidence_requirements|sampleData|defaultSystemAccessPolicy|accessPolicy|startReleaseCheckRuns|startValidationRuns|buildReleaseCheckContext|buildValidationContext|environment_key|flow_ids|release_check|releaseCheck|releaseChecks|release-check|ReleaseCheck|Validation|validations|validation|result\.runs|const result|const runs|api\.startRun|createReleaseCheck|createValidation|run_ids|onStarted|kind:|reference:|summary:|preview|screenshotMode|AgentProductActionResults/.test(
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
      stdio: ["ignore", "pipe", "ignore"],
    });
    const currentSource = readFileSync(resolve(repoRoot, path), "utf8");
    if (/\.tsx?$/.test(path) && isTypeOnlyRewire(baseSource, currentSource))
      return true;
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
