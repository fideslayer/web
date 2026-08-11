import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("System onboarding persists through Registry and explains owner-grant failures", () => {
  const state = read("app/state.tsx");
  const queries = read("app/queries/workspaceData.ts");
  const workspaceApi = read("apiWorkspace.ts");
  const page = read("app/systems/new/page.tsx");
  const workspaceContext = read("auth/workspace-context.tsx");
  const translations = read("i18n/workflowTranslations.ts");
  const generatedRegistry = read("generated/registry.ts");

  assert.match(
    generatedRegistry,
    /"\/api\/v1\/systems"[\s\S]*?get: operations\["get_api_v1_systems"\][\s\S]*?post: operations\["post_api_v1_systems"\]/,
    "the checked-in Registry contract should expose persisted System listing and creation",
  );
  assert.match(
    queries,
    /useSystemsQuery\(\)/,
    "the query boundary should obtain System records from Registry rather than browser state",
  );
  assert.match(
    queries,
    /workspaceApi\.listSystems\(workspaceId\)/,
    "System discovery should use the selected Workspace collection",
  );
  assert.match(
    workspaceContext,
    /https:\/\/fideslayer\.com\/workspace_ids/,
    "workspace choices must be derived from the token claim Auth Service verifies",
  );
  assert.match(
    page,
    /import \{ Alert, Button, Group, Select, Text, TextInput \} from "@mantine\/core"/,
    "onboarding controls must use the project UI library",
  );
  assert.match(
    page,
    /<Select[\s\S]*?data=\{workspaceIds\}/,
    "System creation must present claim-derived workspace choices with the UI-library selector",
  );
  assert.match(
    state,
    /useCreateSystemMutation\(\)/,
    "AppState should delegate System creation to the query boundary",
  );
  assert.match(
    state,
    /workspaceId: selectedWorkspaceId/,
    "System creation must submit the selected claim-derived workspace",
  );
  assert.doesNotMatch(
    state,
    /workspace_id:\s*defaultSystemAccessPolicy\.workspace_id/,
    "System creation must not use a hard-coded default workspace",
  );
  assert.match(
    queries,
    /registryClient\.POST\(\s*"\/api\/v1\/systems"[\s\S]*?body: \{ name, workspace_id: workspaceId \}/,
    "the query mutation should create the System through Registry with its workspace",
  );
  assert.match(
    workspaceApi,
    /`\/systems\?workspace_id=\$\{encodeURIComponent\(workspaceId\)\}`/,
    "the Workspace collection request should be scoped by selected Workspace",
  );
  assert.match(
    queries,
    /invalidateQueries\(\{ queryKey: \["systems"\] \}\)/,
    "the query cache should refresh the persisted collection after owner creation succeeds",
  );
  assert.doesNotMatch(
    queries,
    /createUserSystem|writeUserSystems|readUserSystems/,
    "onboarding must not locally persist a System before Registry grants ownership",
  );
  assert.equal(
    existsSync(
      join(root, "src", "components/SettingsPage/systemPreferences.ts"),
    ),
    false,
    "the localStorage-backed System source must be removed",
  );
  assert.match(
    page,
    /t\("wf\.settings\.ownerGrantFailed"\)/,
    "the onboarding error should clearly identify owner-grant failures",
  );
  assert.match(
    translations,
    /"wf\.settings\.ownerGrantFailed": "Owner access could not be granted"/,
    "the owner-grant failure should have user-facing copy",
  );
});
