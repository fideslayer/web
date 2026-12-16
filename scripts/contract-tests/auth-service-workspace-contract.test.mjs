import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const read = (path) => {
  // Paths are fixed repository-local fixtures.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  return readFileSync(join(root, "src", path), "utf8");
};

test("workspace selection uses the generated Auth Service Workspace contract", () => {
  assert.equal(
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    existsSync(join(root, "src/generated/auth-service.ts")),
    true,
    "the generated Auth Service contract should be checked in",
  );

  const contract = read("generated/auth-service.ts");
  const client = read("generated/auth-service-client.ts");
  const context = read("auth/workspace-context.tsx");
  const query = read("app/queries/workspaces/useWorkspacesQuery.ts");

  assert.match(
    contract,
    /"\/v1\/workspaces":/,
    "the generated contract should expose the Workspace collection",
  );
  assert.match(
    contract,
    /Workspace:/,
    "the generated contract should include the server Workspace schema",
  );
  assert.match(
    client,
    /createClient<paths>/,
    "the Workspace client should be typed by the generated Auth Service contract",
  );
  assert.match(
    client,
    /"\/v1\/workspaces"/,
    "the Workspace client should list the Auth Service collection through the API boundary",
  );
  assert.match(
    context,
    /useWorkspacesQuery/,
    "workspace state should delegate server data to the TanStack Query boundary",
  );
  assert.match(
    query,
    /queryFn: listWorkspaces/,
    "workspace loading should list authenticated Workspaces through the Auth Service client",
  );
  assert.doesNotMatch(
    context,
    /workspaceIdsFromAccessToken|workspace_ids/,
    "workspace selection must not use token claims as its source of truth",
  );
});
