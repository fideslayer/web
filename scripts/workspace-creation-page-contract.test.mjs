import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");
const readRoot = (path) => readFileSync(join(root, path), "utf8");

test("workspace creation has a dedicated user-scoped route", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const userRouter = read("app/[userId]/router.tsx");
  const workspaceCreationLink = read(
    "app/user-settings/workspace-creation-link.tsx",
  );
  const workspaceSettings = read(
    "components/SettingsPage/WorkspaceLifecycleSection.tsx",
  );
  const page = read("app/[userId]/workspace/new/page.tsx");
  const routeScreenshots = readRoot("scripts/route-screenshots.mjs");
  const workspaceUrlSynchronizer = read("app/WorkspaceUrlSynchronizer.tsx");

  assert.match(
    paths,
    /newWorkspace: \(userId: string\).*\/\$\{encodeURIComponent\(userId\)\}\/workspace\/new/s,
    "the path helper should produce /<userid>/workspace/new",
  );
  assert.match(
    router,
    /\.\.\.userRoutes/,
    "the root router should compose user-owned routes",
  );
  assert.match(
    userRouter,
    /path: ":userId"/,
    "the user route module should own the user URL prefix",
  );
  assert.match(
    userRouter,
    /path: "workspace\/new"/,
    "the user route module should expose the workspace creation suffix",
  );
  assert.match(
    workspaceCreationLink,
    /APP_PATHS\.newWorkspace\(authSession\.userId\)/,
    "user management should link to workspace creation for the signed-in user",
  );
  assert.doesNotMatch(
    workspaceSettings,
    /useCreateWorkspaceMutation/,
    "workspace settings should not embed the workspace creation workflow",
  );
  assert.match(
    page,
    /useCreateWorkspaceMutation/,
    "the dedicated page should create workspaces through the existing TanStack mutation",
  );
  assert.match(
    page,
    /setSelectedWorkspaceId\(workspace\.id\)/,
    "a created workspace should become the active workspace",
  );
  assert.match(
    routeScreenshots,
    /path: "\/auth0%7Cowner\/workspace\/new"/,
    "the route screenshot suite should capture the workspace creation page",
  );
  assert.match(
    workspaceUrlSynchronizer,
    /location\.pathname === APP_PATHS\.newWorkspace\(authSession\.userId\)/,
    "workspace URL synchronization should leave the user-scoped creation route intact",
  );
});
