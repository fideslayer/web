import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("systems derive their persisted environment data from TanStack Query", () => {
  const hooks = source("app/queries/systems.ts");
  const home = source("app/page.tsx");
  const newFlow = source("app/flows/new/system/page.tsx");
  const workspaceQuery = source("app/queries/workspaceData.ts");
  const workspacePage = source("app/page.tsx");

  assert.match(hooks, /useQuery\(/, "systems need a TanStack Query reader");
  assert.match(
    hooks,
    /api\.getEnvironmentSettings/,
    "system query should own the environment settings API boundary",
  );
  assert.match(
    home,
    /useSystemsQuery\(/,
    "system home should read systems through the query hook",
  );
  assert.match(
    newFlow,
    /useSystemsQuery\(/,
    "flow creation should read selectable systems through the query hook",
  );
  assert.doesNotMatch(
    home,
    /systemEnvironments/,
    "home must not consume environment state from AppState",
  );
  assert.doesNotMatch(
    newFlow,
    /systemRecords\s*}\s*=\s*useAppState/,
    "flow creation must not read systems from AppState",
  );
  assert.match(
    workspaceQuery,
    /useParams\(\)/,
    "the Systems query should read the workspace route directly",
  );
  assert.match(
    workspaceQuery,
    /workspaceUrlSegment\(name\) === workspaceName/,
    "the Systems query should resolve the URL workspace to its persisted id",
  );
  assert.match(
    workspaceQuery,
    /enabled: Boolean\(workspaceId\)/,
    "the collection request should wait until the route resolves to a workspace",
  );
  assert.doesNotMatch(
    workspacePage,
    /selectedWorkspaceId/,
    "the workspace page must not render a stale selected workspace collection",
  );
});
