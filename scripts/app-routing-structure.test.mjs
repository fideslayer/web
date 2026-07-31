import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const sourceDirectory = join(root, "src");

function read(path) {
  // Paths are test-controlled literals resolved under apps/web/src.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFileSync(join(sourceDirectory, path), "utf8");
}

function assertFile(path) {
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  assert.doesNotThrow(() => statSync(join(sourceDirectory, path)), `${path} should exist`);
}

test("app router is isolated in an app folder with route modules", () => {
  assertFile("app/router.tsx");
  assertFile("app/layout.tsx");
  assertFile("app/page.tsx");
  assertFile("app/flows/new/page.tsx");
  assertFile("app/runs/[runId]/page.tsx");
  assertFile("app/settings/page.tsx");
  assertFile("app/schedules/page.tsx");

  const router = read("app/router.tsx");
  assert.match(router, /createBrowserRouter/, "router should use React Router data router");
  assert.match(router, /children:/, "router should define nested route children");
});

test("root App delegates routing instead of branching on pathname", () => {
  const app = read("App.tsx");
  assert.match(app, /RouterProvider/, "App should render the router provider");
  assert.doesNotMatch(app, /globalThis\.location|pushState|popstate/, "App should not own browser history logic");
  assert.doesNotMatch(app, /isSettingsPage|isSchedulesPage|isNewFlowPage/, "App should not branch on page routes");
});
