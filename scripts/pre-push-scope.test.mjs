import assert from "node:assert/strict";
import { test } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  assetPointerFiles,
  legacyAliases,
  isFullRun,
  makeClosure,
  needsBuild,
  resolveImport,
  routeEntries,
  scopeFor,
  shellAssignments,
  toolingTestFiles,
  touchesTooling,
} from "./pre-push-scope.mjs";

// A fake project: file path -> source text.
const files = {
  "app/page.next.tsx": 'import { Shell } from "../src/components/Shell/Shell";',
  "app/layout.next.tsx": 'import "./globals.css";',
  "app/globals.css": "",
  "app/dash/page.next.tsx":
    'import { Dash } from "../../src/components/Dash/Dash";',
  "src/components/Shell/Shell.tsx": 'import { Badge } from "../Badge/Badge";',
  "src/components/Badge/Badge.tsx": "export const Badge = 1;",
  "src/components/Dash/Dash.tsx": "export const Dash = 1;",
  "src/components/Dash/Dash.stories.tsx": 'import { Dash } from "./Dash";',
  "src/components/Shell/Shell.stories.tsx": 'import { Shell } from "./Shell";',
  ".storybook/preview.ts": 'import "../src/theme.css";',
  "src/theme.css": '@import "./theme.part.css";',
  "src/theme.part.css": "",
  "src/legacy/next-link.tsx": "export default function Link() {}",
  "src/components/Nav/Nav.stories.tsx": 'import Link from "next/link";',
};
const isFile = (path) => path in files;
const closureOf = makeClosure((file) => files[file], isFile);
const routeOutputs = [
  "app/screenshots/home.png",
  "app/dash/screenshots/default.png",
];
const storyFiles = [
  "src/components/Dash/Dash.stories.tsx",
  "src/components/Shell/Shell.stories.tsx",
];
const scope = (changed) =>
  scopeFor({ changed, routeOutputs, storyFiles, closureOf, isFile });

test("resolveImport resolves files and rejects packages", () => {
  assert.equal(
    resolveImport("app/layout.next.tsx", "./globals.css", isFile),
    "app/globals.css",
  );
  assert.equal(
    resolveImport("src/components/Shell/Shell.tsx", "../Badge/Badge", isFile),
    "src/components/Badge/Badge.tsx",
  );
  assert.equal(
    resolveImport("src/components/Badge/Badge.tsx", "./Badge.js", isFile),
    "src/components/Badge/Badge.tsx",
  );
  assert.equal(
    resolveImport("src/components/Shell/Shell.tsx", "react", isFile),
    null,
  );
});

test("docs-only change runs no route, story, or build step", () => {
  const result = scope(["docs/guide.md"]);
  assert.equal(result.full, false);
  assert.equal(result.build, false);
  assert.deepEqual(result.routeOutputs, []);
  assert.deepEqual(result.storyFiles, []);
  assert.deepEqual(result.testFiles, []);
});

test("one component change runs only the routes and stories that import it", () => {
  const result = scope(["src/components/Badge/Badge.tsx"]);
  assert.equal(result.build, true);
  assert.deepEqual(result.routeOutputs, ["app/screenshots/home.png"]);
  assert.deepEqual(result.storyFiles, [
    "src/components/Shell/Shell.stories.tsx",
  ]);
});

test("a change inside one route folder runs only that route", () => {
  const result = scope(["app/dash/page.next.tsx"]);
  assert.deepEqual(result.routeOutputs, ["app/dash/screenshots/default.png"]);
  assert.deepEqual(result.storyFiles, []);
});

test("a layout change runs every route under it", () => {
  const result = scope(["app/layout.next.tsx"]);
  assert.deepEqual(result.routeOutputs, routeOutputs);
});

test("a route without a page file always runs", () => {
  const result = scopeFor({
    changed: ["docs/x.md"],
    routeOutputs: ["app/missing/screenshots/default.png"],
    storyFiles: [],
    closureOf,
    isFile,
  });
  assert.deepEqual(result.routeOutputs, [
    "app/missing/screenshots/default.png",
  ]);
});

test("dependencies, type and lint config, test config and submodules run the full set", () => {
  for (const file of [
    "package.json",
    "pnpm-lock.yaml",
    "tsconfig.json",
    "tsconfig.build.json",
    "eslint.config.js",
    "vitest.config.ts",
    "vitest.browser.config.ts",
    "playwright.config.ts",
    "design-system/src/index.ts",
    "assets",
  ]) {
    assert.equal(isFullRun([file]), true, file);
    const result = scope([file]);
    assert.equal(result.full, true, file);
    assert.equal(result.allRoutes, true, file);
    assert.equal(result.allStories, true, file);
    assert.deepEqual(result.routeOutputs, routeOutputs, file);
    assert.deepEqual(result.storyFiles, storyFiles, file);
  }
});

test("assets files that no route or story imports select no screenshots and no build", () => {
  const result = scope(["assets/icons/unused.svg"]);
  assert.equal(result.full, false);
  assert.equal(result.build, false);
  assert.deepEqual(result.routeOutputs, []);
  assert.deepEqual(result.storyFiles, []);
});

test("an assets file that a story imports selects that story and the build", () => {
  const withAsset = {
    ...files,
    "assets/logos/mark.svg": "",
    "src/components/Dash/Dash.tsx": 'import "../../../assets/logos/mark.svg";',
  };
  const exists = (path) => path in withAsset;
  const result = scopeFor({
    changed: ["assets/logos/mark.svg"],
    routeOutputs,
    storyFiles,
    closureOf: makeClosure((file) => withAsset[file], exists),
    isFile: exists,
  });
  assert.equal(result.full, false);
  assert.equal(result.build, true);
  assert.deepEqual(result.routeOutputs, ["app/dash/screenshots/default.png"]);
  assert.deepEqual(result.storyFiles, ["src/components/Dash/Dash.stories.tsx"]);
});

test("assetPointerFiles lists added and edited files and rejects deletes and renames", () => {
  assert.deepEqual(assetPointerFiles(["A\ta.svg", "M\tdir/b.svg"]), [
    "assets/a.svg",
    "assets/dir/b.svg",
  ]);
  assert.equal(assetPointerFiles(["D\ta.svg"]), null);
  assert.equal(assetPointerFiles(["R100\ta.svg\tb.svg"]), null);
});

test("the hook and its scripts run their own tests plus one representative route and story", () => {
  for (const file of [
    ".husky/pre-push",
    "scripts/pre-push-budget.mjs",
    "scripts/pre-push-scope.mjs",
    "scripts/route-screenshots.mjs",
    "scripts/component-screenshots.mjs",
    "scripts/in-pinned-browser.sh",
  ]) {
    assert.equal(touchesTooling([file]), true, file);
    assert.equal(isFullRun([file]), false, file);
    const result = scope([file]);
    assert.equal(result.full, false, file);
    assert.equal(result.build, false, file);
    assert.deepEqual(result.testFiles, toolingTestFiles, file);
    assert.deepEqual(result.routeOutputs, ["app/screenshots/home.png"], file);
    assert.deepEqual(result.storyFiles, [storyFiles[0]], file);
  }
});

test("a unit test file under scripts/ is not a tooling change", () => {
  assert.equal(touchesTooling(["scripts/husky-hooks.test.mjs"]), false);
  const result = scope(["scripts/husky-hooks.test.mjs"]);
  assert.equal(result.full, false);
  assert.deepEqual(result.testFiles, []);
  assert.deepEqual(result.routeOutputs, []);
});

test("next.config.mjs runs the production build and every route, not the full lint or unit set", () => {
  const result = scope(["next.config.mjs"]);
  assert.equal(result.full, false);
  assert.equal(result.build, true);
  assert.deepEqual(result.routeOutputs, routeOutputs);
  assert.deepEqual(result.storyFiles, []);
  assert.deepEqual(result.testFiles, []);
});

test(".storybook changes run every story, not the full lint or unit set", () => {
  const result = scope([".storybook/main.ts"]);
  assert.equal(result.full, false);
  assert.equal(result.allStories, true);
  assert.deepEqual(result.storyFiles, storyFiles);
  assert.deepEqual(result.routeOutputs, []);
  assert.deepEqual(result.testFiles, []);
  assert.match(shellAssignments(result), /^SCREENSHOT_STORYBOOK_NARROW=0$/m);
});

test("a shared file imported by the Storybook preview runs every story", () => {
  const result = scope(["src/theme.css"]);
  assert.equal(result.allStories, true);
  assert.deepEqual(result.storyFiles, storyFiles);
  assert.match(shellAssignments(result), /^SCREENSHOT_STORYBOOK_NARROW=0$/m);
});

test("a CSS file pulls in the parts it @imports", () => {
  assert.equal(closureOf("src/theme.css").has("src/theme.part.css"), true);
  const result = scope(["src/theme.part.css"]);
  assert.equal(result.allStories, true);
});

test("a Storybook alias maps the package to its project file", () => {
  assert.equal(
    closureOf("src/components/Nav/Nav.stories.tsx").has(
      "src/legacy/next-link.tsx",
    ),
    true,
  );
  assert.equal(legacyAliases["next/link"], "src/legacy/next-link.tsx");
  const aliasFile = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "legacy-next-aliases.ts"),
    "utf8",
  );
  for (const target of Object.values(legacyAliases)) {
    assert.ok(aliasFile.includes(target), target);
  }
});

test("the build runs only for app code and the Next config", () => {
  assert.equal(needsBuild(["docs/a.md"]), false);
  assert.equal(needsBuild(["src/components/Badge/Badge.tsx"]), true);
  assert.equal(needsBuild(["app/page.next.tsx"]), true);
  assert.equal(needsBuild(["next.config.mjs"]), true);
});

test("route page lookup finds the page and its layouts", () => {
  const entries = routeEntries("app/dash/screenshots/default.png", isFile);
  assert.equal(entries.page, "app/dash/page.next.tsx");
  assert.deepEqual(entries.layouts, ["app/layout.next.tsx"]);
});

test("shell assignments quote paths safely and carry the test list", () => {
  const text = shellAssignments({
    full: false,
    build: true,
    allStories: false,
    testFiles: ["scripts/husky-hooks.test.mjs"],
    routeOutputs: ["app/[a]/screenshots/x.png"],
    storyFiles: ["src/a'b.stories.tsx"],
  });
  assert.match(text, /^PRE_PUSH_FULL=0$/m);
  assert.match(text, /^PRE_PUSH_BUILD=1$/m);
  assert.match(
    text,
    /^PRE_PUSH_TEST_FILES='scripts\/husky-hooks\.test\.mjs'$/m,
  );
  assert.match(
    text,
    /^SCREENSHOT_ROUTE_OUTPUTS='app\/\[a\]\/screenshots\/x\.png'$/m,
  );
  assert.match(
    text,
    /SCREENSHOT_STORY_IMPORT_PATHS='\.\/src\/a'\\''b\.stories\.tsx'/,
  );
  assert.match(text, /^SCREENSHOT_STORYBOOK_NARROW=1$/m);
});
