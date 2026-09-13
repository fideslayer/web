import type { RouteObject } from "react-router-dom";
import { EnvironmentsPage } from "../../environments/page";
import { FlowPage } from "../../flows/[flowId]/page";
import { EditReportPage } from "../../reports/[reportId]/page";
import { NewReportPage } from "../../reports/new/page";
import { RunDetailPage } from "../../runs/[runId]/page";
import { NewRunPage } from "../../runs/new/page";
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
      { path: "flows/:flowId", element: <FlowPage /> },
      { path: "reports", element: <SystemReportsPage /> },
      { path: "reports/new", element: <NewReportPage /> },
      { path: "reports/:reportId", element: <EditReportPage /> },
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
      { path: "flows/:flowId", element: <FlowPage /> },
      { path: "reports", element: <SystemReportsPage /> },
      { path: "reports/new", element: <NewReportPage /> },
      { path: "reports/:reportId", element: <EditReportPage /> },
      { path: "runs", element: <SystemRunsPage /> },
      { path: "runs/history", element: <SystemRunHistoryPage /> },
      { path: "runs/new", element: <NewRunPage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "environments", element: <EnvironmentsPage /> },
      { path: "settings", element: <SystemSettingsPage /> },
    ],
  },
] satisfies RouteObject[];
