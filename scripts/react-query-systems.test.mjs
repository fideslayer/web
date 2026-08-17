import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "vitest";
const source = (path) =>
  readFileSync(resolve(import.meta.dirname, "..", "src", path), "utf8");
test("environment prompt persistence is independent from System records", () => {
  const query = source("app/queries/systems.ts");
  const editor = source(
    "components/SettingsPage/environmentSettingsEditor.tsx",
  );
  assert.match(query, /getEnvironmentSettings/);
  assert.match(query, /updateEnvironmentSettings/);
  assert.doesNotMatch(editor, /SystemCard|systemGroups|systemId|systemName/);
});
