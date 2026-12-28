import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("System runs expose a scoped dashboard and filterable history route", () => {
  const paths = [
    source("app/paths.ts"),
    source("app/system-navigation/workspace-system-paths.ts"),
  ].join("\n");
  const systemDashboardPaths = source(
    "app/systems/[systemId]/system-dashboard-paths.ts",
  );
  const systemRunHistoryRoute = source(
    "next/run-routes/SystemRunHistoryRoute.tsx",
  );

  assert.match(paths, /workspaceSystemRunHistory:/);
  assert.match(paths, /systemRunHistory:/);
  assert.match(
    systemDashboardPaths,
    /APP_PATHS\.workspaceSystemRuns\(workspaceName, systemId\)/,
  );
  assert.match(systemRunHistoryRoute, /SystemRunHistoryPage/);
});

test("System overview preserves scoped Settings and Environments destinations", () => {
  const systemDashboardPaths = source(
    "app/systems/[systemId]/system-dashboard-paths.ts",
  );

  assert.match(
    systemDashboardPaths,
    /APP_PATHS\.workspaceSystemSettings\(\s*workspaceName,\s*systemId,?\s*\)/,
  );
  assert.match(systemDashboardPaths, /APP_PATHS\.systemSettings\(systemId\)/);
  assert.match(
    systemDashboardPaths,
    /APP_PATHS\.workspaceSystemEnvironments\(\s*workspaceName,\s*systemId,?\s*\)/,
  );
  assert.match(
    systemDashboardPaths,
    /APP_PATHS\.systemEnvironments\(systemId\)/,
  );
});
