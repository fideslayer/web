import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");

test("workspace system queries are scoped to the selected workspace", () => {
  const queries = source("app/queries/workspaceData.ts");

  assert.match(
    queries,
    /useWorkspaceContext\(\)/,
    "systems must read the active workspace from the workspace boundary",
  );
  assert.match(
    queries,
    /systems:\s*\(workspaceId: string\)\s*=>\s*\["systems", workspaceId\]/,
    "systems must have separate cache entries for each workspace",
  );
  assert.match(
    queries,
    /workspaceApi\.listSystems\(workspaceId\)/,
    "the system query must pass the selected workspace to the product API client",
  );
  assert.match(
    source("apiWorkspace.ts"),
    /listSystems: \(workspaceId: string\)[\s\S]*workspace_id=/,
    "the product API client must serialize workspace_id in the system list request",
  );
});

test("changing workspaces clears the stale selected System", () => {
  const state = source("app/state.tsx");

  assert.match(
    state,
    /useEffect\(\(\)\s*=>\s*\{\s*setSelectedSystemId\(null\);\s*},\s*\[selectedWorkspaceId\]\)/,
    "a workspace switch must clear the previously selected System",
  );
});

test("workspace membership writes use the authenticated product API boundary", () => {
  const workspaceApi = source("apiWorkspace.ts");
  const queries = source("app/queries/workspaceMemberships.ts");

  assert.match(workspaceApi, /listWorkspaces:/);
  assert.match(workspaceApi, /listWorkspaceMemberships:/);
  assert.match(workspaceApi, /createWorkspaceMembership:/);
  assert.match(workspaceApi, /updateWorkspaceMembership:/);
  assert.match(workspaceApi, /removeWorkspaceMembership:/);
  assert.match(queries, /useMutation\(/);
  assert.match(queries, /invalidateQueries/);
  assert.doesNotMatch(queries, /localStorage/);
});
