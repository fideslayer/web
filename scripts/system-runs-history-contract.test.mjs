import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("System runs expose a scoped dashboard and filterable history route", () => {
  const paths = source("app/paths.ts");
  const systemPage = source("app/systems/[systemId]/page.tsx");
  const router = source("app/systems/[systemId]/router.tsx");

  assert.match(paths, /workspaceSystemRunHistory:/);
  assert.match(paths, /systemRunHistory:/);
  assert.match(
    systemPage,
    /APP_PATHS\.workspaceSystemRuns\(workspaceName, decodedSystemId\)/,
  );
  assert.match(router, /path: "runs\/history"/);
  assert.match(router, /SystemRunHistoryPage/);
});

test("System overview preserves scoped Settings and Environments destinations", () => {
  const systemPage = source("app/systems/[systemId]/page.tsx");

  assert.match(
    systemPage,
    /APP_PATHS\.workspaceSystemSettings\(\s*workspaceName,\s*decodedSystemId,?\s*\)/,
  );
  assert.match(systemPage, /APP_PATHS\.systemSettings\(decodedSystemId\)/);
  assert.match(
    systemPage,
    /APP_PATHS\.workspaceSystemEnvironments\(\s*workspaceName,\s*decodedSystemId,?\s*\)/,
  );
  assert.match(systemPage, /APP_PATHS\.systemEnvironments\(decodedSystemId\)/);
});
