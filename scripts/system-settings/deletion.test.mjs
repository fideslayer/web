import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("System Settings deletes only after an exact name confirmation", () => {
  const card = read(
    "../../src/app/systems/[systemId]/settings/cards/SystemDeleteSettingsCard.tsx",
  );
  const queries = read("../../src/app/queries/workspaceData.ts");

  assert.match(
    queries,
    /registryClient\.DELETE\([\s\S]*"\/api\/v1\/systems\/\{system_id\}"/,
  );
  assert.match(queries, /system_id: systemId/);
  assert.match(queries, /useDeleteSystemMutation/);
  assert.match(
    card,
    /confirmationName === system\.name && !deleteSystem\.isPending/,
  );
  assert.match(card, /disabled=\{!canConfirmDeletion\}/);
  assert.match(card, /await deleteSystem\.mutateAsync\(system\.id\)/);
  assert.match(card, /dispatch\(selectSystem\(null\)\);/);
  assert.match(
    card,
    /router\.replace\([\s\S]*workspaceName[\s\S]*APP_PATHS\.home/,
  );
  assert.doesNotMatch(card, /void router\.push\(/);
});

test("Cancel discards a previously typed System-name confirmation", () => {
  const card = read(
    "../../src/app/systems/[systemId]/settings/cards/SystemDeleteSettingsCard.tsx",
  );

  assert.match(
    card,
    /function closeConfirmation\(\)[\s\S]*setConfirmationOpen\(false\)[\s\S]*setConfirmationName\(""\)[\s\S]*setError\(null\)/,
  );
  assert.match(card, /onClose=\{closeConfirmation\}/);
  assert.match(card, /onClick=\{closeConfirmation\}/);
});

test("workspace System Settings uses the active scoped route and returns home after deletion", () => {
  const paths = [
    read("../../src/app/paths.ts"),
    read("../../src/app/system-navigation/workspace-system-paths.ts"),
  ].join("\n");
  const systemSettingsRoute = read(
    "../../src/next/system-routes/SystemSettingsRoute.tsx",
  );
  const card = read(
    "../../src/app/systems/[systemId]/settings/cards/SystemDeleteSettingsCard.tsx",
  );

  assert.match(
    paths,
    /workspaceSystemSettings:\s*"workspace\/:workspaceName\/systems\/:systemId\/settings"/,
  );
  assert.match(systemSettingsRoute, /<SystemSettingsPage\s*\/>/);
  assert.match(card, /\? `\/\$\{encodeURIComponent\(workspaceName\)\}`/);
});
