#!/usr/bin/env node
// Decides which pre-push steps a diff touches. The CLI prints shell
// assignments for the hook to eval; the functions are exported for tests.
import { execFileSync } from "node:child_process";
import { readFileSync, statSync, existsSync } from "node:fs";
import { dirname, join, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { routes } from "./route-screenshot-manifest.mjs";

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Full set: these files can change the result of every check.
// design-system holds tokens and styles that every page uses. A moved assets pointer is
// expanded to the files it changed (see assetPointerFiles); only an unexpanded pointer is full.
const fullRunPatterns = [
  /^package\.json$/,
  /^pnpm-lock\.yaml$/,
  /^tsconfig[^/]*\.json$/,
  /^eslint[^/]*\.(js|mjs|cjs)$/,
  /^vitest[^/]*\.ts$/,
  /^playwright[^/]*\.(ts|js|mjs|cjs)$/,
  /^design-system(\/|$)/,
  /^assets$/,
];

// The production build and the screenshot route set; not lint or unit tests.
const nextConfigPattern = /^next\.config\.mjs$/;

// The full story capture; not lint or unit tests.
const storybookPattern = /^\.storybook\//;

// The hook and its scripts: their own tests, plus one representative route and story.
const toolingPatterns = [/^\.husky\//, /^scripts\/(?!.*\.test\.)/];

// Tests that exercise the hook and the capture scripts.
export const toolingTestFiles = [
  "scripts/husky-hooks.test.mjs",
  "scripts/pre-push-scope.test.mjs",
  "scripts/route-screenshot-manifest.test.mjs",
  "scripts/route-screenshots-mock-routing.test.mjs",
  "scripts/component-screenshot-policy.test.mjs",
  "scripts/app-routing-structure.test.mjs",
];

// Only app code can change a route or a story render, so only it needs a build.
const buildPattern = /^(app|pages|src|public)\//;

export function isFullRun(changed) {
  return changed.some((file) =>
    fullRunPatterns.some((pattern) => pattern.test(file)),
  );
}

export function needsBuild(changed) {
  return changed.some(
    (file) => buildPattern.test(file) || nextConfigPattern.test(file),
  );
}

export function touchesTooling(changed) {
  return changed.some((file) =>
    toolingPatterns.some((pattern) => pattern.test(file)),
  );
}

// Storybook aliases these packages to project files (see scripts/legacy-next-aliases.ts).
// A test checks that this table matches that file.
export const legacyAliases = {
  "next/link": "src/legacy/next-link.tsx",
  "next/navigation": "src/legacy/next-navigation.ts",
};

// Resolves a relative import to a project file, or null for packages.
export function resolveImport(fromFile, specifier, isFile) {
  if (legacyAliases[specifier]) {
    return isFile(legacyAliases[specifier]) ? legacyAliases[specifier] : null;
  }
  if (!specifier.startsWith(".")) return null;
  const { resolvedModule } = ts.resolveModuleName(
    specifier,
    fromFile,
    { moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: true },
    { fileExists: isFile, readFile: () => undefined },
  );
  if (resolvedModule && isFile(resolvedModule.resolvedFileName)) {
    return resolvedModule.resolvedFileName;
  }
  // Exact match for CSS and asset imports such as ./globals.css, which TypeScript does not resolve.
  const exact = posix.normalize(posix.join(posix.dirname(fromFile), specifier));
  return isFile(exact) ? exact : null;
}

// Every project file a file imports, directly or through other imports.
export function makeClosure(readText, isFile) {
  const importsCache = new Map();
  const importsOf = (file) => {
    if (importsCache.has(file)) return importsCache.get(file);
    const found = [];
    if (/\.(ts|tsx|js|mjs|jsx)$/.test(file)) {
      const info = ts.preProcessFile(readText(file), true, true);
      for (const imported of info.importedFiles) {
        const target = resolveImport(file, imported.fileName, isFile);
        if (target) found.push(target);
      }
    }
    // CSS files pull in the parts they @import.
    if (/\.css$/.test(file)) {
      for (const match of readText(file).matchAll(
        /@import\s+(?:url\(\s*)?["']([^"']+)["']/g,
      )) {
        const target = resolveImport(file, match[1], isFile);
        if (target) found.push(target);
      }
    }
    importsCache.set(file, found);
    return found;
  };
  return (entry) => {
    const seen = new Set([entry]);
    const queue = [entry];
    while (queue.length) {
      for (const next of importsOf(queue.pop())) {
        if (!seen.has(next)) {
          seen.add(next);
          queue.push(next);
        }
      }
    }
    return seen;
  };
}

// A route renders its page and every layout from app/ down to the page folder.
export function routeEntries(output, isFile) {
  const pageDir = posix.dirname(posix.dirname(output));
  const page = `${pageDir}/page.next.tsx`;
  const layouts = [];
  const parts = pageDir.split("/");
  for (let index = 1; index <= parts.length; index += 1) {
    const layout = `${parts.slice(0, index).join("/")}/layout.next.tsx`;
    if (isFile(layout)) layouts.push(layout);
  }
  return { page: isFile(page) ? page : null, layouts };
}

const representativeRouteOutput = "app/screenshots/home.png";

export function scopeFor({
  changed,
  routeOutputs,
  storyFiles,
  closureOf,
  isFile,
}) {
  const allRoutes = [...routeOutputs];
  const allStories = [...storyFiles];
  if (isFullRun(changed)) {
    return {
      full: true,
      build: true,
      allRoutes: true,
      allStories: true,
      testFiles: [],
      routeOutputs: allRoutes,
      storyFiles: allStories,
    };
  }
  const changedSet = new Set(changed);
  const touches = (entries) =>
    [...entries].some((file) => changedSet.has(file));
  const routeHits = routeOutputs.filter((output) => {
    const { page, layouts } = routeEntries(output, isFile);
    // A route with no page file cannot be proven unchanged, so it runs.
    if (!page) return true;
    return (
      touches(closureOf(page)) ||
      layouts.some((layout) => touches(closureOf(layout)))
    );
  });
  const storyHits = storyFiles.filter((story) => touches(closureOf(story)));

  const assetsHit =
    changed.some((file) => file.startsWith("assets/")) &&
    (routeHits.length > 0 || storyHits.length > 0);
  const nextConfig = changed.some((file) => nextConfigPattern.test(file));
  // The preview imports shared styles and providers that every story renders with.
  const previewClosure = isFile(".storybook/preview.ts")
    ? closureOf(".storybook/preview.ts")
    : new Set();
  const storybook =
    changed.some((file) => storybookPattern.test(file)) ||
    touches(previewClosure);
  const tooling = touchesTooling(changed);

  const outputs = nextConfig ? allRoutes : routeHits;
  const stories = storybook ? allStories : storyHits;
  if (tooling) {
    const representativeRoute = allRoutes.includes(representativeRouteOutput)
      ? representativeRouteOutput
      : allRoutes[0];
    if (representativeRoute) outputs.push(representativeRoute);
    if (allStories[0]) stories.push(allStories[0]);
  }
  return {
    full: false,
    build: needsBuild(changed) || assetsHit,
    allRoutes: false,
    allStories: storybook,
    testFiles: tooling ? [...toolingTestFiles] : [],
    routeOutputs: [...new Set(outputs)],
    storyFiles: [...new Set(stories)],
  };
}

function gitLines(args) {
  return execFileSync("git", args, { cwd: webRoot, encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
}

// The files an assets pointer bump adds or edits, as "assets/<file>" paths. An asset that
// was deleted or renamed can leave a broken import that no closure shows, so the bump
// stays as the bare "assets" pointer and runs the full set, as does a failed lookup.
export function assetPointerFiles(statusLines) {
  const files = [];
  for (const line of statusLines) {
    const [status, file] = line.split("\t");
    if (!/^[AM]$/.test(status) || !file) return null;
    files.push(`assets/${file}`);
  }
  return files;
}

function expandAssetPointer(changed, base) {
  if (!changed.includes("assets")) return changed;
  try {
    const sha = (rev) =>
      gitLines(["ls-tree", rev, "assets"])[0].split(/\s+/)[2];
    const status = execFileSync(
      "git",
      ["-C", "assets", "diff", "--name-status", sha(base), sha("HEAD")],
      { cwd: webRoot, encoding: "utf8" },
    )
      .split("\n")
      .filter(Boolean);
    const files = assetPointerFiles(status);
    return files
      ? [...changed.filter((file) => file !== "assets"), ...files]
      : changed;
  } catch {
    return changed;
  }
}

export function shellAssignments(scope) {
  const quote = (value) => `'${value.replaceAll("'", "'\\''")}'`;
  return [
    `PRE_PUSH_FULL=${scope.full ? 1 : 0}`,
    `PRE_PUSH_BUILD=${scope.build ? 1 : 0}`,
    `PRE_PUSH_TEST_FILES=${quote(scope.testFiles.join(" "))}`,
    `SCREENSHOT_ROUTE_OUTPUTS=${quote([...new Set(scope.routeOutputs)].join(","))}`,
    `SCREENSHOT_STORY_IMPORT_PATHS=${quote(scope.storyFiles.map((file) => `./${file}`).join(","))}`,
    // A narrowed Storybook build skips the plugin coverage check, so only partial builds set it.
    `SCREENSHOT_STORYBOOK_NARROW=${scope.allStories ? 0 : 1}`,
  ].join("\n");
}

function main() {
  const base = process.argv[2];
  if (!base) {
    console.error("usage: pre-push-scope.mjs <base-ref>");
    process.exitCode = 2;
    return;
  }
  const changed = expandAssetPointer(
    gitLines(["diff", "--name-only", `${base}...HEAD`]),
    base,
  );
  const isFile = (path) => {
    const full = join(webRoot, path);
    return existsSync(full) && statSync(full).isFile();
  };
  const closureOf = makeClosure(
    (file) => readFileSync(join(webRoot, file), "utf8"),
    isFile,
  );
  const storyFiles = gitLines([
    "ls-files",
    "src/**/*.stories.ts",
    "src/**/*.stories.tsx",
  ]);
  const scope = scopeFor({
    changed,
    routeOutputs: routes.map((route) => route.output),
    storyFiles,
    closureOf,
    isFile,
  });
  console.log(shellAssignments(scope));
}

if (import.meta.url === `file://${process.argv[1]}`) main();
