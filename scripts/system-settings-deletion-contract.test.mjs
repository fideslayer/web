import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("System Settings deletes only after an exact name confirmation", () => {
  const page = read("../src/app/systems/[systemId]/settings/page.tsx");
  const queries = read("../src/app/queries/workspaceData.ts");
  const api = read("../src/apiSystems.ts");

  assert.match(
    api,
    /deleteSystem: \(systemId: string\)[\s\S]*method: "DELETE"/,
  );
  assert.match(queries, /useDeleteSystemMutation/);
  assert.match(
    page,
    /confirmationName === system\.name && !deleteSystem\.isPending/,
  );
  assert.match(page, /disabled=\{!canConfirmDeletion\}/);
  assert.match(page, /await deleteSystem\.mutateAsync\(system\.id\)/);
});

test("workspace System Settings use the handbook route and return home after deletion", () => {
  const paths = read("../src/app/paths.ts");
  const workspaceRouter = read("../src/app/[workspaceName]/router.tsx");
  const page = read("../src/app/systems/[systemId]/settings/page.tsx");

  assert.match(
    paths,
    /workspaceSystemSettings: ":workspaceName\/systems\/:systemId\/settings"/,
  );
  assert.match(
    workspaceRouter,
    /path: "systems\/:systemId\/settings", element: <SystemSettingsPage \/>/,
  );
  assert.match(page, /\? `\/\$\{encodeURIComponent\(workspaceName\)\}`/);
});
