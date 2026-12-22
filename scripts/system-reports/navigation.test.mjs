import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("a System page links to its scoped Reports page", () => {
  const paths = [
    source("app/paths.ts"),
    source("app/system-navigation/workspace-system-paths.ts"),
  ].join("\n");
  const systemPage = source("app/systems/[systemId]/page.tsx");
  const systemReportReadinessCard = source(
    "app/systems/[systemId]/readiness-cards/SystemReportReadinessCard.tsx",
  );
  const systemReportsRoute = source(
    "next/system-routes/SystemReportsRoute.tsx",
  );
  const reportsPagePath = "app/systems/[systemId]/reports/page.tsx";
  const routeWorkspacePath = "app/workspace-routing/route-workspace.ts";
  const newFlowPagePath =
    "app/workspaces/[workspaceId]/systems/[systemId]/flow/new/page.tsx";
  const flowFormPath = "components/FlowForm/FlowForm.tsx";
  const flowNavigationPath = "app/navigation-paths/flow-navigation.ts";

  assert.match(
    paths,
    /systemReports: \(systemId: string\) =>\s*`\/systems\/\$\{encodeURIComponent\(systemId\)\}\/reports`/,
    "paths should expose System-owned Reports",
  );
  assert.match(
    paths,
    /workspaceSystemReports: \(workspaceName: string, systemId: string\)/,
    "paths should expose workspace-scoped System Reports",
  );
  assert.match(
    systemPage,
    /<SystemReportReadinessCard/,
    "the System page should provide a Report availability card",
  );
  assert.match(
    systemReportReadinessCard,
    /APP_PATHS\.systemReports\(systemId\)/,
    "the System Report availability card should provide a Reports link for itself",
  );
  assert.match(
    systemReportsRoute,
    /<SystemReportsPage\s*\/>/,
    "the System Reports route should resolve the dedicated Reports page",
  );
  assert.equal(
    existsSync(join(root, "src", reportsPagePath)),
    true,
    "the dedicated System Reports page should exist",
  );

  const reportsPage = source(reportsPagePath);
  assert.match(
    reportsPage,
    /useSystemReportsQuery\(decodedSystemId\)/,
    "the System Reports page should load only persisted Reports owned by the current System",
  );
  assert.match(
    reportsPage,
    /const \{ selectedWorkspaceId, workspaces \} = useWorkspaceContext\(\)/,
    "the System Reports page should resolve a Workspace before starting a Flow",
  );
  assert.match(
    reportsPage,
    /newSystemFlowPath\([\s\S]*workspaceName,[\s\S]*workspaceId,[\s\S]*decodedSystemId/,
    "the System Reports page should hand users off to Flow creation for the same named route Workspace and System",
  );
  assert.match(
    source(flowNavigationPath),
    /APP_PATHS\.newWorkspaceFlow\(workspaceName, systemId\)/,
  );
  assert.match(reportsPage, /workspaceIdForRoute\(/);
  assert.match(
    source(routeWorkspacePath),
    /workspaceUrlSegment\(workspace\.name\) === workspaceName/,
    "a workspace-scoped System route must not use a stale selected Workspace",
  );
  const reportCatalogItem = source(
    "app/systems/[systemId]/reports/catalog/SystemReportCatalogItem.tsx",
  );
  assert.match(
    reportCatalogItem,
    /ui\.system\.reportsUseInFlow/,
    "each persisted Report should provide a visible Flow handoff",
  );
  assert.match(
    reportsPage,
    /newFlowPath[\s\S]*\?report=\$\{encodeURIComponent\(reportId\)\}/,
    "the Report handoff should retain the chosen Report ID in Flow creation",
  );
  assert.match(
    paths,
    /newSystemFlowWithReport:[\s\S]*?\?report=\$\{encodeURIComponent\(reportId\)\}/,
    "the Flow creation path should encode an optional selected Report",
  );

  const newFlowPage = source(newFlowPagePath);
  const flowForm = source(flowFormPath);
  assert.match(flowForm, /useFlowReportSelection/);
  assert.match(
    newFlowPage,
    /selectedReportIdFromSearch\(searchParameters\)/,
    "Flow creation should validate the selected Report URL parameter",
  );
  assert.match(
    newFlowPage,
    /selectedReportId=\{selectedReportId\}/,
    "Flow creation should pass the validated Report to the form",
  );
  assert.match(
    source("components/FlowForm/hooks/use-flow-report-selection.ts"),
    /reports\?\.some\(\(report\) => report\.id === selectedReportId\)/,
    "the form should only preselect a Report that belongs to the chosen System",
  );
});
