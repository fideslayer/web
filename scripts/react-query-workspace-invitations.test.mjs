import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace invitation state uses scoped TanStack queries and invalidates after writes", () => {
  const hooksPath = join(
    root,
    "src",
    "app",
    "queries",
    "workspaceInvitations.ts",
  );
  assert.equal(existsSync(hooksPath), true);

  const hooks = read("app/queries/workspaceInvitations.ts");
  assert.match(hooks, /useQuery\(/);
  assert.match(hooks, /useMutation\(/);
  assert.match(hooks, /listWorkspaceInvitations/);
  assert.match(hooks, /createWorkspaceInvitation/);
  assert.match(hooks, /revokeWorkspaceInvitation/);
  assert.match(hooks, /workspaceInvitationQueryKey\(workspaceId\)/);
  assert.match(
    hooks,
    /invalidateQueries\(\{\s*queryKey: workspaceInvitationQueryKey\(workspaceId\),?\s*\}\)/,
  );
});
