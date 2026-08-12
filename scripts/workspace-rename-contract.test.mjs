import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace settings rename through the persisted Auth Service contract", () => {
  const client = read("generated/auth-service-client.ts");
  const context = read("auth/workspace-context.tsx");
  const settings = read("components/SettingsPage/SettingsPage.tsx");

  assert.match(
    client,
    /authServiceClient\.PATCH\(\s*"\/v1\/workspaces\/\{workspace_id\}"/,
    "the generated Auth Service client should PATCH the persisted Workspace endpoint",
  );
  assert.match(
    context,
    /updateWorkspace: \(workspace: Workspace\) => void/,
    "Workspace context should accept the persisted renamed Workspace",
  );
  assert.match(
    settings,
    /updatePersistedWorkspace\(/,
    "saving a Workspace name should update the app's server-backed Workspace context",
  );
  assert.match(
    settings,
    /ui\.settings\.workspaceName/,
    "Workspace settings should expose an accessible Workspace name field",
  );
  assert.match(
    settings,
    /ui\.settings\.saveWorkspaceName/,
    "Workspace settings should provide a clear save action",
  );
});
