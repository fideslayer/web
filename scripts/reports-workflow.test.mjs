import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");
const file = (path) => statSync(join(root, "src", path));

test("workspace reports have typed CRUD client methods and selected ids in validation starts", () => {
  const api = source("apiWorkflows.ts");
  const types = source("apiTypes.ts");

  assert.match(
    types,
    /interface WorkspaceReport/,
    "WorkspaceReport should model the persisted report contract",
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
  assert.match(
    api,
    /listWorkspaceReports/,
    "API should list workspace reports",
  );
  assert.match(
    api,
    /createWorkspaceReport/,
    "API should create workspace reports",
  );
  assert.match(
    api,
    /updateWorkspaceReport/,
    "API should update workspace reports",
  );
  assert.match(
    api,
    /deleteWorkspaceReport/,
    "API should delete workspace reports",
  );
  assert.match(
    api,
    /\/workspaces\/\$\{encodeURIComponent\(workspaceId\)\}\/reports/,
    "CRUD calls should be workspace-scoped",
  );
});

test("report routes use the workspace named in the address instead of a fabricated workspace", () => {
  const state = source("app/state.tsx");
  const stateTypes = source("app/stateTypes.ts");
  const router = source("app/router.tsx");
  const reportRouter = source("app/reports/[reportId]/router.tsx");
  const newRun = source("app/runs/new/page.tsx");
  const workspaceRoutes = source("app/[workspaceName]/router.tsx");
  const reportScope = source("app/reports/workspace-report-scope.ts");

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
  assert.match(
    router,
    /path: "reports"/,
    "router should expose the reports registry",
  );
  assert.match(
    router,
    /path: "reports\/new"/,
    "router should expose report creation",
  );
  assert.match(
    reportRouter,
    /path: "reports\/:reportId"/,
    "the Report route module should expose report editing",
  );
  assert.match(
    workspaceRoutes,
    /path: "reports"[\s\S]*element: <ReportsPage \/>/,
    "workspace routes should expose the report registry",
  );
  assert.match(
    workspaceRoutes,
    /path: "reports\/new"[\s\S]*element: <NewReportPage \/>/,
    "workspace routes should expose report creation",
  );
  assert.match(
    workspaceRoutes,
    /path: "runs\/new"[\s\S]*element: <NewRunPage \/>/,
    "workspace routes should expose run setup",
  );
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
