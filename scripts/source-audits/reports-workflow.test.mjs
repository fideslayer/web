import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");
const file = (path) => statSync(join(root, "src", path));

test("System Reports have typed CRUD client methods scoped by owning System, and selected ids in validation starts", () => {
  const api = source("api-modules/apiWorkflows.ts");
  const types = source("apiTypes.ts");

  assert.match(
    types,
    /SystemReport = RegistryReport/,
    "SystemReport should model the Registry-owned report contract",
  );
  assert.match(
    types,
    /CreateReportRequest =\s*\n?\s*registryComponents\["schemas"\]\["CreateReportRequest"\]/,
    "report creation should require the Registry's owning-System request contract",
  );
  assert.match(
    types,
    /NormalizedValidationFields[\s\S]*?report_ids: string\[\]/,
    "persisted validations should normalize selected report ids",
  );
  assert.match(
    types,
    /report_ids: string\[\]/,
    "validation starts should carry selected report ids",
  );
  assert.match(api, /listReports:/, "API should list System Reports");
  assert.match(
    api,
    /getReport: \(reportId: string\)/,
    "API should read a System Report by id",
  );
  assert.match(
    api,
    /createReport: \(report: CreateReportRequest\)/,
    "API should create a System Report with an explicit owning system_id",
  );
  assert.match(
    api,
    /updateReport: \(reportId: string, report: UpdateReportRequest\)/,
    "API should update a System Report by id",
  );
  assert.match(
    api,
    /deleteReport: \(reportId: string\)/,
    "API should delete a System Report by id",
  );
  assert.match(
    api,
    /createReport: \(report: CreateReportRequest\) =>\s*\n\s*requestApi<SystemReport>\("\/reports", \{\s*\n\s*method: "POST"/,
    "report creation should POST the owning-System request to /reports",
  );
  assert.doesNotMatch(
    api,
    /\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/reports/,
    "CRUD calls must not use the retired workspace-scoped report route",
  );
});

test("report routes use the workspace named in the address instead of a fabricated workspace", () => {
  const state = source("app/state.tsx");
  const stateTypes = source("app/state-types/stateTypes.ts");
  const newRun = source("app/runs/new/page.tsx");
  const reportScope = source("app/reports/workspace-report-scope.ts");
  const assertTopFile = (path) =>
    assert.doesNotThrow(
      () => statSync(join(root, path)),
      `${path} should exist`,
    );

  for (const path of [
    "app/reports/page.tsx",
    "app/reports/new/page.tsx",
    "app/reports/[reportId]/page.tsx",
    "components/WorkspaceReportForm/WorkspaceReportForm.tsx",
  ]) {
    assert.doesNotThrow(() => file(path), `${path} should exist`);
  }
  assert.doesNotMatch(
    state,
    /DEFAULT_WORKSPACE_ID|api\.listWorkspaceReports/,
    "app refresh must only request resources provided by the local Registry",
  );
  assert.doesNotMatch(
    stateTypes,
    /reports: WorkspaceReport\[\]/,
    "reports should not remain in legacy app state",
  );
  assert.match(
    newRun,
    /useReportsQuery/,
    "run setup should source Registry system reports from the query cache",
  );
  assert.doesNotMatch(
    newRun,
    /useWorkspaceReportsQuery|useWorkspaceReportScope/,
    "run setup must not call the retired workspace report contract",
  );
  assert.match(
    reportScope,
    /workspaceUrlSegment\(name\) === workspaceName/,
    "report scope should resolve the workspace from the address",
  );
  assert.doesNotMatch(
    reportScope,
    /workspace-guidde/,
    "report scope must not use a fabricated workspace",
  );
  assertTopFile("app/reports/page.next.tsx");
  assertTopFile("app/reports/new/page.next.tsx");
  assertTopFile("app/reports/[reportId]/page.next.tsx");
  assertTopFile("app/[workspaceName]/reports/page.next.tsx");
  assertTopFile("app/[workspaceName]/reports/new/page.next.tsx");
  assertTopFile(
    "app/[workspaceName]/systems/[systemId]/reports/new/page.next.tsx",
  );
  assertTopFile("app/[workspaceName]/runs/new/page.next.tsx");
});

test("the create menu opens report creation and run setup starts only selected saved resources", () => {
  const menu = source("components/CreateMenu/CreateMenu.tsx");
  const runSetup = source("components/RunSetupPage/RunSetupPage.tsx");
  const runState = source("components/RunSetupPage/runSetup.ts");

  assert.match(
    menu,
    /newReportPath/,
    "CreateMenu should receive a dedicated report route",
  );
  assert.match(
    menu,
    /href=\{newReportPath\}/,
    "CreateMenu report item should use the dedicated route",
  );
  assert.match(
    runState,
    /selectedReportIds: string\[\]/,
    "run state should track selected saved reports",
  );
  assert.match(
    runSetup,
    /runApi\.createRun/,
    "run setup should persist selected saved Flows without auto-triggering them",
  );
  assert.doesNotMatch(
    runSetup,
    /api\.createFlow/,
    "run setup must not create a Flow as a side effect",
  );
  assert.doesNotMatch(
    runSetup,
    /buildRunFlow/,
    "run setup must not synthesize a Flow before starting",
  );
});
