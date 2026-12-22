import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("an authenticated user with a successfully empty Workspace query is sent to creation", () => {
  const context = read("auth/workspace-context.tsx");
  const synchronizer = read(
    "app/authenticated-shell/WorkspaceUrlSynchronizer.tsx",
  );

  assert.match(
    context,
    /isSuccess: boolean/,
    "Workspace context should distinguish a successful empty result from loading or errors",
  );
  assert.match(
    context,
    /isSuccess: fallbackWorkspaces !== null \|\| workspacesQuery\.isSuccess/,
    "fallback data should be successful while live Workspace results use TanStack Query success",
  );
  assert.match(
    synchronizer,
    /useAuthSession/,
    "the redirect should use the authenticated identity for the user-scoped route",
  );
  assert.match(
    synchronizer,
    /if \(isLoading \|\| !isSuccess\) return;/,
    "loading and unsuccessful Workspace queries must not redirect",
  );
  assert.match(
    synchronizer,
    /workspaces\.length === 0 && authSession && !isNewWorkspaceRoute/,
    "only a successful empty Workspace list should redirect, never the creation page itself",
  );
  assert.match(
    synchronizer,
    /APP_PATHS\.newWorkspace\(authSession\.userId\)\}\$\{search\}\$\{globalThis\.location\.hash\}/,
    "the redirect should target the authenticated user's creation route and preserve query/hash semantics",
  );
  assert.match(
    synchronizer,
    /router\.replace\(/,
    "the empty-state redirect should replace the unusable route in history",
  );
});
