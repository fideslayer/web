import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { test } from "vitest";

import {
  outputPathFor,
  routes,
  viewportSizes,
} from "./route-screenshot-manifest.mjs";

const webRoot = resolve(import.meta.dirname, "..");

test("every route screenshot is colocated beside a real App Router page.next.tsx", () => {
  for (const route of routes) {
    assert.match(
      route.output,
      /^app\//,
      `${route.output} must live under app/ beside its page.next.tsx`,
    );
    const routeDirectory = dirname(dirname(resolve(webRoot, route.output)));
    assert.ok(
      existsSync(resolve(routeDirectory, "page.next.tsx")),
      `${route.output} has no page.next.tsx at ${routeDirectory}`,
    );
  }
});

test("route screenshot filenames follow <state>.<viewport>.png", () => {
  for (const route of routes) {
    const filename = outputPathFor(route).split("/").at(-1);
    assert.match(
      filename,
      /^[a-z][a-z0-9-]*\.(desktop|mobile)\.png$/,
      `${route.output} produced an invalid filename: ${filename}`,
    );
    assert.ok(
      Object.hasOwn(viewportSizes, route.viewport ?? "desktop"),
      `${route.output} references an unknown viewport: ${route.viewport}`,
    );
  }
});

test("no two routes resolve to the same captured screenshot file", () => {
  const seen = new Map();
  for (const route of routes) {
    const finalPath = outputPathFor(route);
    const owner = seen.get(finalPath);
    if (owner) {
      assert.fail(
        `${finalPath} is captured by both "${owner}" and "${route.path}"`,
      );
    }
    seen.set(finalPath, route.path);
  }
});

test("System-scoped route screenshots are owned by the workspace/[workspaceName] canonical route", () => {
  const systemScopedStates = [
    "screenshots/default",
    "screenshots/run-status-summary",
    "environments/screenshots/default",
    "settings/screenshots/default",
    "flows/screenshots/default",
    "flows/[flowId]/screenshots/default",
    "flows/screenshots/empty",
    "reports/screenshots/default",
    "runs/screenshots/default",
    "runs/screenshots/empty",
    "runs/history/screenshots/default",
    "runs/history/screenshots/attention",
    "runs/history/screenshots/empty",
    "runs/[runId]/screenshots/system-scoped",
    "flow/new/screenshots/default",
  ];

  for (const state of systemScopedStates) {
    const owner = routes.find((route) =>
      route.output.endsWith(`systems/[systemId]/${state}.png`),
    );
    assert.ok(owner, `no route captures systems/[systemId]/${state}.png`);
    assert.match(
      owner.output,
      /^app\/workspace\/\[workspaceName]\/systems\/\[systemId]\//,
      `${owner.output} must be owned by app/workspace/[workspaceName]/systems/[systemId], not an alias route`,
    );
  }

  const aliasSystemRoots = [
    "app/systems/[systemId]",
    "app/workspaces/[workspaceId]/systems/[systemId]",
  ];
  for (const route of routes) {
    for (const aliasRoot of aliasSystemRoots) {
      assert.ok(
        !route.output.startsWith(`${aliasRoot}/`),
        `${route.output} duplicates a canonical System screenshot on an alias route`,
      );
    }
  }
});

test("overview, settings, and environments have real desktop and mobile captures", () => {
  const desktopMobilePairs = [
    "app/workspace/[workspaceName]/systems/[systemId]/screenshots/default",
    "app/workspace/[workspaceName]/systems/[systemId]/settings/screenshots/default",
    "app/workspace/[workspaceName]/systems/[systemId]/environments/screenshots/default",
  ];

  for (const base of desktopMobilePairs) {
    for (const viewport of ["desktop", "mobile"]) {
      const expected = `${base}.${viewport}.png`;
      assert.ok(
        routes.some((route) => outputPathFor(route) === expected),
        `missing ${expected}`,
      );
    }
  }
});

test("empty agent dashboard has expanded main-stage regression evidence", () => {
  const expanded = routes.find((route) => route.spatialExpanded);
  assert.equal(expanded?.path, "/dynamic-dashboard");
  assert.ok(outputPathFor(expanded).endsWith("expanded.desktop.png"));
});

test("fixture URLs match their parameterized screenshot owners", () => {
  for (const route of routes) {
    const segments = route.output.split("/screenshots/")[0].split("/").slice(1);
    const actual = new URL(route.path, "http://fixture.test").pathname
      .split("/")
      .slice(1)
      .filter(Boolean);
    assert.equal(actual.length, segments.length, route.path);
    segments.forEach((segment, index) => {
      if (!segment.startsWith("["))
        assert.equal(actual[index], segment, route.path);
    });
    if (route.output.includes("systems/[systemId]")) {
      assert.match(
        route.path,
        /^\/workspace\/development\/systems\/(demo-system|empty-system)(\/|$|\?)/,
      );
    }
  }
});

test("all route PNGs belong to the manifest and none remain in legacy owners", () => {
  const pngs = readdirSync(resolve(webRoot, "app"), { recursive: true })
    .filter((path) => path.endsWith(".png"))
    .map((path) => `app/${path}`)
    .sort();
  assert.deepEqual(pngs, routes.map(outputPathFor).sort());
  for (const directory of ["src/app", "src/auth"]) {
    assert.deepEqual(
      readdirSync(resolve(webRoot, directory), { recursive: true }).filter(
        (path) =>
          /screenshots\/.*\.(png|gitkeep)$/.test(path) &&
          !(
            directory === "src/app" &&
            /^dynamic-dashboard\/plugins\/[^/]+\/screenshots\/[^/]+\.png$/.test(
              path,
            )
          ),
      ),
      [],
    );
  }
});

test("CI uploads the colocated route artifact tree", () => {
  const workflow = readFileSync(
    resolve(webRoot, ".github/workflows/linecheck.yml"),
    "utf8",
  );
  assert.ok(workflow.includes("path: app/**/screenshots/*.png"));
  assert.ok(!workflow.includes("path: src/app/**/screenshots/*.png"));
});
