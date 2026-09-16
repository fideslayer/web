import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import { routes } from "./route-screenshot-manifest.mjs";

const read = (path) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("dynamic dashboard is an independent Next client route, not the System page", () => {
  assert.match(
    read("app/dynamic-dashboard/page.next.tsx"),
    /DynamicDashboardClient/,
  );
  assert.match(
    read("app/dynamic-dashboard/DynamicDashboardClient.tsx"),
    /ssr: false/,
  );
  assert.match(
    read("src/next/DynamicDashboardRoute.tsx"),
    /dynamic-dashboard\/DynamicDashboardPage/,
  );
  assert.doesNotMatch(
    read("src/app/systems/[systemId]/page.tsx"),
    /DynamicDashboard|SpatialPluginGrid/,
  );
  assert.match(
    read("src/app/WorkspaceUrlSynchronizer.tsx"),
    /pathname === APP_PATHS.dynamicDashboard/,
  );
  assert.match(
    read("src/components/ProfileMenu/ProfileMenu.tsx"),
    /href={APP_PATHS.dynamicDashboard}/,
  );
});

test("dynamic route evidence covers empty, selected, mobile and expanded states", () => {
  const captures = routes.filter(
    (route) => route.path === "/dynamic-dashboard",
  );
  assert.ok(captures.some((route) => !route.dynamicSystem));
  assert.ok(
    captures.some(
      (route) => route.dynamicSystem && route.viewport === "mobile",
    ),
  );
  assert.ok(
    captures.some((route) => route.dynamicSystem && route.spatialExpanded),
  );
  assert.ok(
    captures.every((route) =>
      route.output.startsWith("app/dynamic-dashboard/screenshots/"),
    ),
  );
});
