import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("System onboarding persists through Registry and explains owner-grant failures", () => {
  const queries = read("app/queries/workspaceData.ts");
  const page = read("app/systems/new/page.tsx");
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
    /registryClient\.GET\(\s*"\/api\/v1\/systems"/,
    "System discovery should use Registry's authorized collection endpoint",
  );
  assert.match(
    queries,
    /registryClient\.POST\(\s*"\/api\/v1\/systems"[\s\S]*?body: \{ name, workspace_id: workspaceId \}/,
    "onboarding should create the System through Registry with its workspace",
  );
  assert.match(
    queries,
    /invalidateQueries\(\{ queryKey: queryKeys\.systems \}\)/,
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
