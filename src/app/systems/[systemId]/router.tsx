import type { RouteObject } from "react-router-dom";
import { EnvironmentsPage } from "../../environments/page";
import { RunDetailPage } from "../../runs/[runId]/page";
import { SystemFlowsPage } from "./flows/page";
import { SystemPage } from "./page";
import { SystemReportsPage } from "./reports/page";
import { SystemRunHistoryPage } from "./runs/history/page";
import { SystemRunsPage } from "./runs/page";
import { SystemSettingsPage } from "./settings/page";

export const systemRoutes = [
  {
    path: "systems/:systemId",
    children: [
      { index: true, element: <SystemPage /> },
      { path: "flows", element: <SystemFlowsPage /> },
      { path: "reports", element: <SystemReportsPage /> },
      { path: "runs", element: <SystemRunsPage /> },
      { path: "runs/history", element: <SystemRunHistoryPage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "environments", element: <EnvironmentsPage /> },
      { path: "settings", element: <SystemSettingsPage /> },
    ],
  },
] satisfies RouteObject[];

export const workspaceSystemRoutes = [
  {
    path: "workspace/:workspaceName/systems/:systemId",
    children: [
      { index: true, element: <SystemPage /> },
      { path: "flows", element: <SystemFlowsPage /> },
      { path: "reports", element: <SystemReportsPage /> },
      { path: "runs", element: <SystemRunsPage /> },
      { path: "runs/history", element: <SystemRunHistoryPage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "environments", element: <EnvironmentsPage /> },
      { path: "settings", element: <SystemSettingsPage /> },
    ],
  },
] satisfies RouteObject[];
