import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace-scoped routes compose System-owned route modules", () => {
  const router = read("app/router.tsx");
  const workspaceRouter = read("app/workspaces/[workspaceId]/router.tsx");
  const systemRouter = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/router.tsx",
  );

  assert.match(
    router,
    /import \{ workspaceRoutes \} from "\.\/workspaces\/\[workspaceId\]\/router";/,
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
    /import \{ systemRoutes \} from "\.\/systems\/\[systemId\]\/router";/,
    "the workspace router should compose the System route module",
  );
  assert.match(
    workspaceRouter,
    /\.\.\.systemRoutes/,
    "the workspace router should register System-owned routes",
  );
  assert.match(
    systemRouter,
    /path: "systems\/:systemId"/,
    "the System router should own the nested System URL prefix",
  );
  assert.match(
    systemRouter,
    /path: "flow\/new"/,
    "the System route module should preserve the Flow creation suffix",
  );
});
