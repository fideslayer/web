import assert from "node:assert/strict";
import { test } from "vitest";
import {
  isFullRun,
  makeClosure,
  needsBuild,
  routeEntries,
  scopeFor,
  shellAssignments,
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

test("docs-only change runs no route, story, or build step", () => {
  const result = scope(["docs/guide.md"]);
  assert.equal(result.full, false);
  assert.equal(result.build, false);
  assert.deepEqual(result.routeOutputs, []);
  assert.deepEqual(result.storyFiles, []);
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

test("shared config, submodules and scripts run the full set", () => {
  for (const file of [
    "package.json",
    "pnpm-lock.yaml",
    "tsconfig.json",
    "eslint.config.js",
    "vitest.config.ts",
    ".husky/pre-push",
    "design-system/src/index.ts",
    "scripts/route-screenshots.mjs",
  ]) {
    assert.equal(isFullRun([file]), true, file);
    const result = scope([file]);
    assert.equal(result.full, true, file);
    assert.deepEqual(result.routeOutputs, routeOutputs, file);
    assert.deepEqual(result.storyFiles, storyFiles, file);
  }
  assert.equal(isFullRun(["scripts/husky-hooks.test.mjs"]), false);
});

test("the build runs only for app code", () => {
  assert.equal(needsBuild(["docs/a.md"]), false);
  assert.equal(needsBuild(["src/components/Badge/Badge.tsx"]), true);
  assert.equal(needsBuild(["app/page.next.tsx"]), true);
});

test("route page lookup finds the page and its layouts", () => {
  const entries = routeEntries("app/dash/screenshots/default.png", isFile);
  assert.equal(entries.page, "app/dash/page.next.tsx");
  assert.deepEqual(entries.layouts, ["app/layout.next.tsx"]);
});

test("shell assignments quote paths safely", () => {
  const text = shellAssignments({
    full: false,
    build: true,
    routeOutputs: ["app/[a]/screenshots/x.png"],
    storyFiles: ["src/a'b.stories.tsx"],
  });
  assert.match(text, /^PRE_PUSH_FULL=0$/m);
  assert.match(text, /^PRE_PUSH_BUILD=1$/m);
  assert.match(
    text,
    /^SCREENSHOT_ROUTE_OUTPUTS='app\/\[a\]\/screenshots\/x\.png'$/m,
  );
  assert.match(
    text,
    /SCREENSHOT_STORY_IMPORT_PATHS='\.\/src\/a'\\''b\.stories\.tsx'/,
  );
});
