import type { RouteObject } from "react-router-dom";
import { AppLayout } from "../layout";
import { HomePage } from "../page";
import { NewSystemPage } from "./systems/new/page";
import { SystemCreationDonePage } from "./systems/new/done/page";
import { ReportsPage } from "../reports/page";
import { NewReportPage } from "../reports/new/page";
import { EditReportPage } from "../reports/[reportId]/page";
import { NewRunPage } from "../runs/new/page";
import { FlowPage } from "../flows/[flowId]/page";
import { RunDetailPage } from "../runs/[runId]/page";
import { SystemRunHistoryPage } from "../systems/[systemId]/runs/history/page";
import { SystemRunsPage } from "../systems/[systemId]/runs/page";

export const workspaceNameRoutes = [
  {
    path: "/:workspaceName",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        id: "workspace-new-system",
        path: "systems/new",
        element: <NewSystemPage />,
      },
      { path: "systems/new/done", element: <SystemCreationDonePage /> },

      { path: "reports", element: <ReportsPage /> },
      { path: "reports/new", element: <NewReportPage /> },
      { path: "reports/:reportId", element: <EditReportPage /> },
      { path: "flows/:flowId", element: <FlowPage /> },
      { path: "runs/new", element: <NewRunPage /> },
      { path: "systems/:systemId/runs", element: <SystemRunsPage /> },
      {
        path: "systems/:systemId/runs/history",
        element: <SystemRunHistoryPage />,
      },
      { path: "systems/:systemId/runs/new", element: <NewRunPage /> },
      {
        path: "systems/:systemId/runs/:runId",
        element: <RunDetailPage />,
      },
    ],
  },
] satisfies RouteObject[];
