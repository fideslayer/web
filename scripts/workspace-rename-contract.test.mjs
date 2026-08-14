import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace settings manage the persisted Workspace lifecycle", () => {
  const client = read("generated/auth-service-client.ts");
  const context = read("auth/workspace-context.tsx");
  const settings = read("components/SettingsPage/SettingsPage.tsx");
  const lifecycle = read(
    "components/SettingsPage/WorkspaceLifecycleSection.tsx",
  );

  assert.match(
    client,
    /authServiceClient\.POST\(\s*"\/v1\/workspaces"/,
    "the Auth Service client should create persisted Workspaces",
  );
  assert.match(
    client,
    /authServiceClient\.PATCH\(\s*"\/v1\/workspaces\/\{workspace_id\}"/,
    "the Auth Service client should rename persisted Workspaces",
  );
  assert.match(
    client,
    /authServiceClient\.POST\(\s*"\/v1\/workspaces\/\{workspace_id\}\/archive"/,
    "the Auth Service client should archive persisted Workspaces instead of destructively deleting them",
  );
  assert.match(
    context,
    /addWorkspace: \(workspace: Workspace\) => void/,
    "Workspace context should immediately include a newly created Workspace",
  );
  assert.match(
    context,
    /removeWorkspace: \(workspaceId: string\) => void/,
    "Workspace context should remove an archived Workspace and select a remaining Workspace",
  );
  assert.match(
    settings,
    /<WorkspaceLifecycleSection/,
    "the Workspace settings page should compose the lifecycle management section",
  );
  assert.match(
    lifecycle,
    /createPersistedWorkspace\(/,
    "settings should create Workspaces through the persisted Auth Service contract",
  );
  assert.match(
    lifecycle,
    /updatePersistedWorkspace\(/,
    "settings should rename Workspaces through the persisted Auth Service contract",
  );
  assert.match(
    lifecycle,
    /archivePersistedWorkspace\(/,
    "settings should archive Workspaces through the persisted Auth Service contract",
  );
  assert.match(
    lifecycle,
    /ui\.settings\.createWorkspace/,
    "settings should provide an accessible Workspace creation action",
  );
  assert.match(
    lifecycle,
    /ui\.settings\.archiveWorkspace/,
    "settings should provide an explicit archive action",
  );
});
