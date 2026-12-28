import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "vitest";

const root = new URL("../..", import.meta.url).pathname;
const source = (path) => readFileSync(join(root, "src", path), "utf8");

test("a System page leads to its Flow library", () => {
  const systemDashboardPaths = source(
    "app/systems/[systemId]/system-dashboard-paths.ts",
  );

  assert.match(
    systemDashboardPaths,
    /APP_PATHS\.systemFlows\(systemId\)/,
    "the System dashboard should offer a Flow-library link scoped to itself",
  );
  assert.match(
    source("app/systems/[systemId]/page.tsx"),
    /ui\.systemsOverview\.flows/,
    "the Flow-library entry should have translated Flows copy",
  );
});

test("the System Flow library lists persisted flows and offers scoped creation", () => {
  const systemFlowsRoute = source("next/flow-routes/SystemFlowsRoute.tsx");
  const flowPage = source("app/systems/[systemId]/flows/page.tsx");
  const flowActions = source(
    "app/systems/[systemId]/flows/FlowCatalogRunActions.tsx",
  );
  const flowNavigation = source("app/navigation-paths/flow-navigation.ts");
  const routeWorkspace = source("app/workspace-routing/route-workspace.ts");
  const workspaceSynchronizer = source(
    "app/authenticated-shell/WorkspaceUrlSynchronizer.tsx",
  );

  assert.match(
    systemFlowsRoute,
    /<SystemFlowsPage\s*\/>/,
    "the System Flow-library route should resolve the dedicated Flow library",
  );
  assert.match(flowPage, /useFlowsQuery\(\)/);
  assert.match(flowPage, /flow\.system_id === systemId/);
  assert.match(
    flowPage,
    /newSystemFlowPath\(workspaceName, workspaceId, systemId\)/,
    "New flow must preserve a named route Workspace and System ownership in the URL",
  );
  assert.match(
    flowNavigation,
    /APP_PATHS\.newWorkspaceFlow\(workspaceName, systemId\)/,
  );
  assert.match(flowPage, /workspaceIdForRoute\(/);
  assert.match(
    routeWorkspace,
    /workspaceUrlSegment\(workspace\.name\) === workspaceName/,
  );
  assert.match(flowPage, /ui\.flow\.new/);
  assert.match(flowActions, /ui\.flow\.open/);
  assert.match(
    flowActions,
    /systemFlowPath\(workspaceName, flowId, returnTo\)/,
  );
  assert.match(
    workspaceSynchronizer,
    /pathname\.startsWith\("\/systems\/"\)/,
    "System pages must not be redirected to the workspace home before their Flow links can be used",
  );
});
