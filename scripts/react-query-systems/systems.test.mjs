import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("systems derive their persisted environment data from TanStack Query", () => {
  const hooks = source("app/queries/systems.ts");
  const home = source("app/page.tsx");
  const newFlow = source(
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx",
  );

  assert.match(hooks, /useQuery\(/, "systems need a TanStack Query reader");
  assert.match(
    hooks,
    /api\.getEnvironmentSettings/,
    "system query should own the environment settings API boundary",
  );
  assert.match(
    home,
    /useSystemsQuery\(/,
    "system home should read systems through the query hook",
  );
  assert.match(
    newFlow,
    /useParams<Record<string, string>>\(\)/,
    "scoped Flow creation should read its System from the URL",
  );
  assert.doesNotMatch(
    home,
    /systemEnvironments/,
    "home must not consume environment state from AppState",
  );
  assert.match(
    newFlow,
    /useSystemsQuery\(/,
    "combined Flow creation needs persisted System records for its selector",
  );
});

test("System IDs are stable routing, membership, and environment boundaries", () => {
  const systemApi = source("api-modules/systems.ts");
  const environmentTypes = source("apiTypes.ts");
  const environmentDrafts = source("components/RunSetupPage/runEnvironment.ts");
  const groups = source(
    "components/SettingsPage/environment-list/environmentSystemGroups.ts",
  );
  const card = source(
    "components/SettingsPage/environment-list/SystemCard.tsx",
  );
  const environmentPage = source("app/environments/page.tsx");

  assert.match(systemApi, /getSystem: \(systemId: string\)/);
  assert.match(systemApi, /updateSystem: \(systemId: string, name: string\)/);
  assert.match(systemApi, /`\/systems\/\$\{encodeURIComponent\(systemId\)\}`/);
  assert.match(environmentTypes, /system_id: string \| null/);
  assert.doesNotMatch(environmentTypes, /system_name\?:/);
  assert.match(environmentDrafts, /systemId\?: string/);
  assert.match(groups, /environment\.systemId/);
  assert.match(card, /systemId=\{group\.systemId\}/);
  assert.match(card, /APP_PATHS\.system\(group\.systemId\)/);
  assert.match(environmentPage, /systemId=\{systemId\}/);
});

test("System rename persists the System record without rewriting environments", () => {
  const hooks = source("app/queries/workspaceData.ts");
  const state = source(
    "components/SettingsPage/environment-draft-state/useEnvironmentSettingsState.ts",
  );
  const actions = source(
    "components/SettingsPage/environment-draft-state/environmentSettingsDraftActions.ts",
  );
  const card = source(
    "components/SettingsPage/environment-list/SystemCard.tsx",
  );
  const environmentPage = source("app/environments/page.tsx");

  assert.match(hooks, /useRenameSystemMutation/);
  assert.match(hooks, /api\.updateSystem/);
  assert.match(state, /useRenameSystemMutation\(\)/);
  assert.match(state, /renameSystem\.mutate/);
  assert.doesNotMatch(actions, /renameSystem/);
  assert.match(card, /onBlur=\{\(\) => onSystemRename\(group\.systemId/);
  assert.match(environmentPage, /managementOnly/);
  assert.doesNotMatch(environmentPage, /newSystemFlowPath/);
});
