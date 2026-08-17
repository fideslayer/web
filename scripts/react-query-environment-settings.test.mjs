import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");
test("environment settings use the flat query cache and mutation", () => {
  const settings = source(
    "components/SettingsPage/useEnvironmentSettingsState.ts",
  );
  const persistence = source(
    "components/SettingsPage/useEnvironmentSettingsPersistence.ts",
  );
  assert.match(settings, /useEnvironmentPromptsQuery\(/);
  assert.doesNotMatch(settings, /useSystemsQuery|systemId|systemName/);
  assert.match(persistence, /useWriteEnvironmentPromptsMutation\(/);
});
