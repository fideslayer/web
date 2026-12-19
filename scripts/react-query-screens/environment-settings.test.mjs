import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";

const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "..", "src", path), "utf8");

test("environment settings use the shared query cache and mutation", () => {
  const settings = source(
    "components/SettingsPage/environment-draft-state/useEnvironmentSettingsState.ts",
  );

  assert.match(
    settings,
    /useSystemsQuery\(/,
    "settings should read persisted environments through TanStack Query",
  );
  const persistence = source(
    "components/SettingsPage/environment-draft-state/useEnvironmentSettingsPersistence.ts",
  );
  assert.match(
    persistence,
    /useWriteEnvironmentPromptsMutation\(/,
    "settings saves should use the shared mutation",
  );
  assert.doesNotMatch(
    settings,
    /\b(?:loadEnvironmentPrompts|writeEnvironmentPrompts|resetEnvironmentPrompts)\(/,
    "settings must not bypass the query boundary",
  );
});
