import assert from "node:assert/strict";
import { read } from "../read.mjs";

/** Route wiring: system pages, runs, flows, reports and settings. */
export function checkWiringSystemPages() {
  const workspaceSystemPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/page.next.tsx",
  );
  assert.match(workspaceSystemPage, /SystemClient/);

  const workspaceIdSystemPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/page.next.tsx",
  );
  assert.match(workspaceIdSystemPage, /SystemClient/);

  const systemClient = read("app/systems/[systemId]/SystemClient.tsx");
  assert.match(systemClient, /"use client"/);
  assert.match(systemClient, /dynamic/);
  assert.match(systemClient, /ssr:\s*false/);
  assert.match(systemClient, /SystemRoute/);

  const systemRoute = read("src/next/system-routes/SystemRoute.tsx");

  assert.match(systemRoute, /<SystemPage\s*\/>/);

  const systemRunsPage = read("app/systems/[systemId]/runs/page.next.tsx");
  assert.match(systemRunsPage, /SystemRunsClient/);

  const workspaceSystemRunsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/page.next.tsx",
  );
  assert.match(workspaceSystemRunsPage, /SystemRunsClient/);

  const workspaceIdSystemRunsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/page.next.tsx",
  );
  assert.match(workspaceIdSystemRunsPage, /SystemRunsClient/);

  const systemRunsClient = read(
    "app/systems/[systemId]/runs/SystemRunsClient.tsx",
  );
  assert.match(systemRunsClient, /"use client"/);
  assert.match(systemRunsClient, /dynamic/);
  assert.match(systemRunsClient, /ssr:\s*false/);
  assert.match(systemRunsClient, /SystemRunsRoute/);

  const systemRunsRoute = read("src/next/system-routes/SystemRunsRoute.tsx");

  assert.match(systemRunsRoute, /<SystemRunsPage\s*\/>/);

  const systemRunDetailPage = read(
    "app/systems/[systemId]/runs/[runId]/page.next.tsx",
  );
  assert.match(systemRunDetailPage, /SystemRunDetailClient/);

  const workspaceSystemRunDetailPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/[runId]/page.next.tsx",
  );
  assert.match(workspaceSystemRunDetailPage, /SystemRunDetailClient/);

  const workspaceIdSystemRunDetailPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/[runId]/page.next.tsx",
  );
  assert.match(workspaceIdSystemRunDetailPage, /SystemRunDetailClient/);

  const systemRunDetailClient = read(
    "app/systems/[systemId]/runs/[runId]/SystemRunDetailClient.tsx",
  );
  assert.match(systemRunDetailClient, /ssr:\s*false/);
  assert.match(systemRunDetailClient, /SystemRunDetailRoute/);

  const systemRunDetailRoute = read(
    "src/next/run-routes/SystemRunDetailRoute.tsx",
  );

  assert.match(systemRunDetailRoute, /<RunDetailPage\s*\/>/);

  const systemFlowsPage = read("app/systems/[systemId]/flows/page.next.tsx");
  assert.match(systemFlowsPage, /SystemFlowsClient/);

  const workspaceSystemFlowsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flows/page.next.tsx",
  );
  assert.match(workspaceSystemFlowsPage, /SystemFlowsClient/);

  const workspaceNameSystemFlowsPage = read(
    "app/[workspaceName]/systems/[systemId]/flows/page.next.tsx",
  );
  assert.match(workspaceNameSystemFlowsPage, /SystemFlowsClient/);

  const workspaceIdSystemFlowsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flows/page.next.tsx",
  );
  assert.match(workspaceIdSystemFlowsPage, /SystemFlowsClient/);

  const systemFlowsClient = read(
    "app/systems/[systemId]/flows/SystemFlowsClient.tsx",
  );
  assert.match(systemFlowsClient, /"use client"/);
  assert.match(systemFlowsClient, /ssr:\s*false/);
  assert.match(systemFlowsClient, /SystemFlowsRoute/);

  const systemFlowsRoute = read("src/next/flow-routes/SystemFlowsRoute.tsx");

  assert.match(systemFlowsRoute, /<SystemFlowsPage\s*\/>/);

  const workspaceIdSystemFlowDetailPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/flows/[flowId]/page.next.tsx",
  );
  assert.match(workspaceIdSystemFlowDetailPage, /FlowDetailClient/);

  const workspaceNameSystemFlowDetailPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/flows/[flowId]/page.next.tsx",
  );
  assert.match(workspaceNameSystemFlowDetailPage, /FlowDetailClient/);

  const namedWorkspaceSystemFlowDetailPage = read(
    "app/[workspaceName]/systems/[systemId]/flows/[flowId]/page.next.tsx",
  );
  assert.match(namedWorkspaceSystemFlowDetailPage, /FlowDetailClient/);

  const systemFlowDetailPage = read(
    "app/systems/[systemId]/flows/[flowId]/page.next.tsx",
  );
  assert.match(systemFlowDetailPage, /FlowDetailClient/);

  const systemReportsPage = read(
    "app/systems/[systemId]/reports/page.next.tsx",
  );
  assert.match(systemReportsPage, /SystemReportsClient/);

  const systemReportsClient = read(
    "app/systems/[systemId]/reports/SystemReportsClient.tsx",
  );
  assert.match(systemReportsClient, /"use client"/);
  assert.match(systemReportsClient, /ssr:\s*false/);
  assert.match(systemReportsClient, /SystemReportsRoute/);

  const workspaceSystemReportsPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/reports/page.next.tsx",
  );
  assert.match(workspaceSystemReportsPage, /SystemReportsClient/);

  const namedWorkspaceSystemReportsPage = read(
    "app/[workspaceName]/systems/[systemId]/reports/page.next.tsx",
  );
  assert.match(namedWorkspaceSystemReportsPage, /SystemReportsClient/);

  const workspaceIdSystemReportsPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/reports/page.next.tsx",
  );
  assert.match(workspaceIdSystemReportsPage, /SystemReportsClient/);

  const namedWorkspaceSystemNewReportPage = read(
    "app/[workspaceName]/systems/[systemId]/reports/new/page.next.tsx",
  );
  assert.match(namedWorkspaceSystemNewReportPage, /NewReportClient/);

  const systemReportsRoute = read(
    "src/next/system-routes/SystemReportsRoute.tsx",
  );

  assert.match(systemReportsRoute, /<SystemReportsPage\s*\/>/);

  const systemRunHistoryPage = read(
    "app/systems/[systemId]/runs/history/page.next.tsx",
  );
  assert.match(systemRunHistoryPage, /SystemRunHistoryClient/);

  const workspaceSystemRunHistoryPage = read(
    "app/workspace/[workspaceName]/systems/[systemId]/runs/history/page.next.tsx",
  );
  assert.match(workspaceSystemRunHistoryPage, /SystemRunHistoryClient/);

  const workspaceIdSystemRunHistoryPage = read(
    "app/workspaces/[workspaceId]/systems/[systemId]/runs/history/page.next.tsx",
  );
  assert.match(workspaceIdSystemRunHistoryPage, /SystemRunHistoryClient/);

  const systemRunHistoryClient = read(
    "app/systems/[systemId]/runs/history/SystemRunHistoryClient.tsx",
  );
  assert.match(systemRunHistoryClient, /"use client"/);
  assert.match(systemRunHistoryClient, /dynamic/);
  assert.match(systemRunHistoryClient, /ssr:\s*false/);
  assert.match(systemRunHistoryClient, /SystemRunHistoryRoute/);

  const systemRunHistoryRoute = read(
    "src/next/run-routes/SystemRunHistoryRoute.tsx",
  );

  assert.match(systemRunHistoryRoute, /<SystemRunHistoryPage\s*\/>/);

  const systemSettingsPage = read(
    "app/systems/[systemId]/settings/page.next.tsx",
  );
}
