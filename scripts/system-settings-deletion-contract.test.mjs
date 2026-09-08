import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("System Settings deletes only after an exact name confirmation", () => {
  const page = read("../src/app/systems/[systemId]/settings/page.tsx");
  const queries = read("../src/app/queries/workspaceData.ts");

  assert.match(
    queries,
    /registryClient\.DELETE\([\s\S]*"\/api\/v1\/systems\/\{system_id\}"/,
  );
  assert.match(queries, /system_id: systemId/);
  assert.match(queries, /useDeleteSystemMutation/);
  assert.match(
    page,
    /confirmationName === system\.name && !deleteSystem\.isPending/,
  );
  assert.match(page, /disabled=\{!canConfirmDeletion\}/);
  assert.match(page, /await deleteSystem\.mutateAsync\(system\.id\)/);
  assert.match(page, /dispatch\(selectSystem\(null\)\);/);
  assert.match(
    page,
    /window\.location\.replace\([\s\S]*workspaceName[\s\S]*APP_PATHS\.home/,
  );
  assert.doesNotMatch(page, /void navigate\(/);
});

test("Cancel discards a previously typed System-name confirmation", () => {
  const page = read("../src/app/systems/[systemId]/settings/page.tsx");

  assert.match(
    page,
    /function closeConfirmation\(\)[\s\S]*setConfirmationOpen\(false\)[\s\S]*setConfirmationName\(""\)[\s\S]*setError\(null\)/,
  );
  assert.match(page, /onClose=\{closeConfirmation\}/);
  assert.match(page, /onClick=\{closeConfirmation\}/);
});

test("workspace System Settings uses the active scoped route and returns home after deletion", () => {
  const paths = read("../src/app/paths.ts");
  const router = read("../src/app/systems/[systemId]/router.tsx");
  const page = read("../src/app/systems/[systemId]/settings/page.tsx");

  assert.match(
    paths,
    /workspaceSystemSettings:\s*"workspace\/:workspaceName\/systems\/:systemId\/settings"/,
  );
  assert.match(router, /path: "settings", element: <SystemSettingsPage \/>/);
  assert.match(page, /\? `\/\$\{encodeURIComponent\(workspaceName\)\}`/);
});
