import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, "src", path), "utf8");

test("workspace settings manage the persisted Workspace lifecycle", () => {
  const client = read("generated/auth-service-client.ts");
  const workspaceQueries = read("app/queries/workspaces.ts");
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
    workspaceQueries,
    /useQuery\(/,
    "Workspace reads should be managed by TanStack Query",
  );
  assert.match(
    workspaceQueries,
    /useMutation\(/,
    "Workspace writes should be managed by TanStack Query mutations",
  );
  assert.match(
    workspaceQueries,
    /onMutate:/,
    "Workspace mutations should apply an optimistic cache update before the network response",
  );
  assert.match(
    workspaceQueries,
    /onError:/,
    "failed optimistic Workspace mutations should restore the previous cache value",
  );
  assert.match(
    workspaceQueries,
    /queryClient\.setQueryData/,
    "successful mutations should update the Workspace query cache",
  );
  assert.match(
    settings,
    /<WorkspaceLifecycleSection/,
    "the Workspace settings page should compose the lifecycle management section",
  );
  assert.match(
    lifecycle,
    /useCreateWorkspaceMutation/,
    "settings should create Workspaces through a TanStack mutation",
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
