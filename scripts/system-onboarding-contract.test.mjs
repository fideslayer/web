import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("System onboarding persists through Registry and explains owner-grant failures", () => {
  const state = read("app/state.tsx");
  const page = read("app/systems/new/page.tsx");
  const translations = read("i18n/workflowTranslations.ts");
  const generatedRegistry = read("generated/registry.ts");

  assert.match(
    generatedRegistry,
    /"\/api\/v1\/systems"[\s\S]*?post: operations\["post_api_v1_systems"\]/,
    "the checked-in Registry contract should expose persisted System creation",
  );
  assert.match(
    state,
    /registryClient\.POST\(\s*"\/api\/v1\/systems"[\s\S]*?body:\s*\{\s*name:\s*systemName,\s*workspace_id:\s*defaultSystemAccessPolicy\.workspace_id,\s*\}/,
    "onboarding should create the System through Registry with its workspace",
  );
  assert.match(
    state,
    /setSystemRecords\(\(records\) => \[\.\.\.records, \{ id: system\.id, name: system\.name \}\]\)/,
    "the UI registry should use the persisted System identity returned by Registry",
  );
  assert.doesNotMatch(
    state,
    /createUserSystem|writeUserSystems/,
    "onboarding must not locally persist a System before Registry grants ownership",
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
