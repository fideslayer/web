import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace settings manage the persisted Workspace lifecycle", () => {
  const client = read("generated/auth-service-client.ts");
  const workspacesQuery = read("app/queries/workspaces/useWorkspacesQuery.ts");
  const createMutation = read(
    "app/queries/workspaces/useCreateWorkspaceMutation.ts",
  );
  const updateMutation = read(
    "app/queries/workspaces/useUpdateWorkspaceMutation.ts",
  );
  const archiveMutation = read(
    "app/queries/workspaces/useArchiveWorkspaceMutation.ts",
  );
  const settings = read("components/SettingsPage/SettingsPage.tsx");
  const lifecycle = read(
    "components/SettingsPage/workspace-lifecycle/WorkspaceLifecycleSection.tsx",
  );
  const creationPage = read("app/[userId]/workspace/new/page.tsx");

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
    workspacesQuery,
    /useQuery\(/,
    "Workspace reads should be managed by a dedicated TanStack Query hook",
  );
  for (const mutation of [createMutation, updateMutation, archiveMutation]) {
    assert.match(
      mutation,
      /useMutation\(/,
      "each Workspace write should live in its own TanStack mutation hook",
    );
    assert.match(
      mutation,
      /onMutate:/,
      "Workspace mutations should apply an optimistic cache update before the network response",
    );
    assert.match(
      mutation,
      /onError:/,
      "failed optimistic Workspace mutations should restore the previous cache value",
    );
  }
  assert.match(
    settings,
    /<WorkspaceLifecycleSection/,
    "the Workspace settings page should compose the lifecycle management section",
  );
  assert.match(
    creationPage,
    /useCreateWorkspaceMutation/,
    "the dedicated page should create Workspaces through a TanStack mutation",
  );
  assert.match(
    lifecycle,
    /useUpdateWorkspaceMutation/,
    "settings should rename Workspaces through a TanStack mutation",
  );
  assert.match(
    lifecycle,
    /useArchiveWorkspaceMutation/,
    "settings should archive Workspaces through a TanStack mutation",
  );
  assert.match(
    creationPage,
    /ui\.settings\.createWorkspace/,
    "the dedicated page should provide an accessible Workspace creation action",
  );
  assert.match(
    lifecycle,
    /ui\.settings\.archiveWorkspace/,
    "settings should provide an explicit archive action",
  );
});
