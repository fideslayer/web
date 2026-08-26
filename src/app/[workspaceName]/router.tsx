import type { RouteObject } from "react-router-dom";
import { AppLayout } from "../layout";
import { HomePage } from "../page";
import { NewSystemPage } from "./systems/new/page";
import { SystemCreationDonePage } from "./systems/new/done/page";
import { ReportsPage } from "../reports/page";
import { NewReportPage } from "../reports/new/page";
import { EditReportPage } from "../reports/[reportId]/page";
import { NewRunPage } from "../runs/new/page";
import { SystemSettingsPage } from "../systems/[systemId]/settings/page";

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
      { path: "systems/:systemId/settings", element: <SystemSettingsPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "reports/new", element: <NewReportPage /> },
      { path: "reports/:reportId", element: <EditReportPage /> },
      { path: "runs/new", element: <NewRunPage /> },
    ],
  },
] satisfies RouteObject[];
