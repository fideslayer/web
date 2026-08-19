import type { RouteObject } from "react-router-dom";
import { EnvironmentsPage } from "../../environments/page";
import { HomePage } from "../../page";
import { RunDetailPage } from "../../runs/[runId]/page";
import { SystemFlowsPage } from "./flows/page";
import { SystemPage } from "./page";

export const systemRoutes = [
  {
    path: "systems/:systemId",
    children: [
      { index: true, element: <SystemPage /> },
      { path: "flows", element: <SystemFlowsPage /> },
      { path: "runs", element: <HomePage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "environments", element: <EnvironmentsPage /> },
    ],
  },
] satisfies RouteObject[];

export const workspaceSystemRoutes = [
  {
    path: "workspace/:workspaceName/systems/:systemId",
    children: [
      { index: true, element: <SystemPage /> },
      { path: "flows", element: <SystemFlowsPage /> },
      { path: "runs", element: <HomePage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "environments", element: <EnvironmentsPage /> },
    ],
  },
] satisfies RouteObject[];
