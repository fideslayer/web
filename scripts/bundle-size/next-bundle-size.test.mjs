import assert from "node:assert/strict";
import { test } from "vitest";
import { evaluateBundleBudget } from "./next-bundle-size.mjs";

const appBuildManifest = {
  pages: {
    "/layout.next": [
      "static/chunks/webpack-a.js",
      "static/chunks/main-app-a.js",
    ],
  },
};
const reactLoadableManifest = {
  "app/ApplicationClient.tsx -> ../src/next/ApplicationLayout": {
    files: ["static/chunks/shell-a.js", "static/css/shell-a.css"],
  },
};
const sizes = {
  "static/chunks/webpack-a.js": 10_000,
  "static/chunks/main-app-a.js": 10_000,
  "static/chunks/shell-a.js": 10_000,
  "static/css/shell-a.css": 5_000,
};
const sizeOf = (file) => sizes[file];
const cssFiles = ["static/css/shell-a.css"];

test("passes when both JS and CSS totals stay under their limits", () => {
  const result = evaluateBundleBudget({
    appBuildManifest,
    reactLoadableManifest,
    sizeOf,
    cssFiles,
    limits: { js: 100_000, css: 100_000, route: 100_000 },
  });

  assert.equal(result.js.ok, true);
  assert.equal(result.css.ok, true);
  assert.equal(result.js.total, 30_000);
  assert.equal(result.css.total, 5_000);
});

test("fails when the dynamic app-shell JS total exceeds its limit", () => {
  const result = evaluateBundleBudget({
    appBuildManifest,
    reactLoadableManifest,
    sizeOf,
    cssFiles,
    limits: { js: 20_000, css: 100_000, route: 100_000 },
  });

  assert.equal(result.js.ok, false);
  assert.equal(result.css.ok, true);
});

test("fails when CSS is measured and exceeds its own limit independently of JS", () => {
  const result = evaluateBundleBudget({
    appBuildManifest,
    reactLoadableManifest,
    sizeOf,
    cssFiles,
    limits: { js: 100_000, css: 1_000, route: 100_000 },
  });

  assert.equal(result.js.ok, true);
  assert.equal(result.css.ok, false);
});

test("throws instead of silently passing when the root layout has no tracked files", () => {
  assert.throws(
    () =>
      evaluateBundleBudget({
        appBuildManifest: { pages: {} },
        reactLoadableManifest,
        sizeOf,
        cssFiles,
        limits: { js: 100_000, css: 100_000, route: 100_000 },
      }),
    /layout\.next/,
  );
});

test("throws instead of silently passing when the app-shell dynamic import is untracked", () => {
  assert.throws(
    () =>
      evaluateBundleBudget({
        appBuildManifest,
        reactLoadableManifest: {},
        sizeOf,
        cssFiles,
        limits: { js: 100_000, css: 100_000, route: 100_000 },
      }),
    /ApplicationLayout/,
  );
});

test("de-duplicates files shared between the root layout and the app shell", () => {
  const result = evaluateBundleBudget({
    appBuildManifest: {
      pages: { "/layout.next": ["static/chunks/shell-a.js"] },
    },
    reactLoadableManifest,
    sizeOf,
    cssFiles,
    limits: { js: 100_000, css: 100_000, route: 100_000 },
  });

  assert.equal(result.js.total, 10_000);
});

test("fails oversized lazy route chunks outside the application shell", () => {
  const result = evaluateBundleBudget({
    appBuildManifest,
    reactLoadableManifest: {
      ...reactLoadableManifest,
      "app/example -> ExampleRoute": { files: ["static/chunks/huge.js"] },
    },
    cssFiles,
    sizeOf: (file) => (file.endsWith("huge.js") ? 200_000 : sizeOf(file)),
    limits: { js: 100_000, css: 100_000, route: 100_000 },
  });
  assert.equal(result.js.ok, true);
  assert.equal(result.route.ok, false);
});

test("measures emitted CSS not listed by either manifest", () => {
  const result = evaluateBundleBudget({
    appBuildManifest,
    reactLoadableManifest,
    cssFiles: [...cssFiles, "static/css/other.css"],
    sizeOf: (file) => (file.endsWith("other.css") ? 200_000 : sizeOf(file)),
    limits: { js: 100_000, css: 100_000, route: 100_000 },
  });
  assert.equal(result.css.ok, false);
});

test("rejects missing emitted CSS instead of a zero-byte pass", () => {
  assert.throws(
    () =>
      evaluateBundleBudget({
        appBuildManifest,
        reactLoadableManifest,
        cssFiles: [],
        sizeOf,
        limits: { js: 100_000, css: 100_000, route: 100_000 },
      }),
    /must not be empty/,
  );
});
