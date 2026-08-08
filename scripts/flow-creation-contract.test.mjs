import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
function read(path) {
  return readFileSync(join(root, "src", path), "utf8");
}

test("Flow creation selects an existing System then collects one prompt", () => {
  const form = read("components/FlowForm/FlowForm.tsx");
  const page = read("app/flows/new/page.tsx");
  const surface = `${form}\n${page}`;

  assert.match(
    form,
    /systemRecords: UserSystemRecord\[\]/,
    "the form should receive the existing System registry",
  );
  assert.match(
    form,
    /selectedSystemId\?: string \| null/,
    "the active System should preselect when available",
  );
  assert.match(
    form,
    /<select[^>]*id="flow-system"/,
    "System selection should be a labeled native select",
  );
  assert.match(
    form,
    /systemRecords\.map/,
    "the selector should list saved Systems",
  );
  assert.match(
    form,
    /id="flow-prompt"/,
    "the prompt should have a stable labeled field",
  );
  assert.match(
    form,
    /t\("ui\.coverage\.goal"\)/,
    "the user-facing goal label should be translated",
  );
  assert.match(
    form,
    /name: nameFromPrompt\(goal\)/,
    "the Flow name should be derived from the prompt, not requested separately",
  );
  assert.match(
    form,
    /disabled=\{busy \|\| systemRecords\.length === 0\}/,
    "creation should be blocked without a System",
  );
  assert.doesNotMatch(
    form,
    /authHint|agentCount|ui\.flow\.nameOptional/,
    "creation should not expose implementation-only Flow configuration",
  );
  assert.match(
    surface,
    /systemRecords=\{systemRecords\}/,
    "the page should pass the System registry to the form",
  );
  assert.match(
    surface,
    /selectedSystemId=\{selectedSystemId\}/,
    "the page should pass the active System to the form",
  );
});

test("System creation persists the authenticated owner before adding local UI state", () => {
  const state = read("app/state.tsx");
  const systemCreation = read("app/systemCreation.ts");
  const registryContract = read("generated/registry.ts");

  assert.match(
    registryContract,
    /"\/api\/v1\/systems\/\{system_id\}\/owner"/,
    "the generated Registry contract should expose owner bootstrap",
  );
  assert.match(
    systemCreation,
    /registryClient\.POST\(\s*"\/api\/v1\/systems\/\{system_id\}\/owner"/,
    "System creation should call the generated Registry client",
  );
  assert.match(
    state,
    /await createPersistedSystem\(systemName\);[\s\S]*writeUserSystems/,
    "the persisted owner must succeed before the system enters browser state",
  );
});
