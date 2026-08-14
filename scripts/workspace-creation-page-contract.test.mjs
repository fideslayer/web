import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace creation has a dedicated user-scoped route", () => {
  const paths = read("app/paths.ts");
  const router = read("app/router.tsx");
  const workspaceCreationLink = read(
    "app/user-settings/workspace-creation-link.tsx",
  );
  const workspaceSettings = read(
    "components/SettingsPage/WorkspaceLifecycleSection.tsx",
  );
  const page = read("app/[userId]/workspace/new/page.tsx");

  assert.match(
    paths,
    /newWorkspace: \(userId: string\).*\/\$\{encodeURIComponent\(userId\)\}\/workspace\/new/s,
    "the path helper should produce /<userid>/workspace/new",
  );
  assert.match(
    router,
    /path: ":userId\/workspace\/new"/,
    "the router should expose the user-scoped workspace creation path",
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
});
