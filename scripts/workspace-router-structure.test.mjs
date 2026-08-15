import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace-scoped routes are owned by the workspace route module", () => {
  const router = [
    read("app/router.tsx"),
    read("app/[workspaceName]/router.tsx"),
  ].join("\n");
  const workspaceRouter = read("app/workspaces/[workspaceId]/router.tsx");

  assert.match(
    router,
    /import \{ workspaceRoutes \} from "\.\.\/workspaces\/\[workspaceId\]\/router";/,
    "the application router should compose workspace-owned routes",
  );
  assert.match(
    router,
    /\.\.\.workspaceRoutes/,
    "the application router should register the workspace route module",
  );
  assert.doesNotMatch(
    router,
    /path: "workspaces\/:workspaceId\//,
    "workspace-scoped paths should not be declared in the root router",
  );
  assert.match(
    workspaceRouter,
    /path: "workspaces\/:workspaceId"/,
    "the workspace router should own the workspace URL prefix",
  );
  assert.match(
    workspaceRouter,
    /path: "systems\/:systemId\/flow\/new"/,
    "the sample nested route should preserve the Flow creation suffix",
  );
});
