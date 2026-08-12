import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace names have stable kebab-case URL segments", () => {
  const workspaceUrl = read("auth/workspace-url.ts");

  assert.match(
    workspaceUrl,
    /export function workspaceUrlSegment\(name: string\)/,
    "workspace URL segments should derive from persisted workspace names",
  );
  assert.match(
    workspaceUrl,
    /normalize\("NFKD"\)/,
    "workspace URL segments should normalize user-provided names",
  );
  assert.match(
    workspaceUrl,
    /replace\(\/\[\^a-z0-9\]\+\/g, "-"\)/,
    "workspace URL segments should be kebab-case",
  );
});

test("the app route and shell synchronize the selected workspace with the URL", () => {
  const router = read("app/router.tsx");
  const layout = read("app/layout.tsx");
  const workspaceContext = read("auth/workspace-context.tsx");

  assert.match(
    router,
    /path: "\/:workspaceName"/,
    "the app shell should accept a workspace name at the URL root",
  );
  assert.match(
    layout,
    /WorkspaceUrlSynchronizer/,
    "the shell should synchronize the route and selected workspace",
  );
  assert.match(
    layout,
    /navigate\(`\/\$\{workspaceUrlSegment\(workspace\.name\)\}`/,
    "switching workspaces should navigate to the selected workspace URL",
  );
  assert.match(
    workspaceContext,
    /nextWorkspaces\[0\]\?\.id \?\? null/,
    "loading workspaces should select the first workspace when none is selected",
  );
});
