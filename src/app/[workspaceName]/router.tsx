import type { RouteObject } from "react-router-dom";
import { AppLayout } from "../layout";
import { HomePage } from "../page";
import { NewSystemPage } from "./systems/new/page";
import { SystemCreationDonePage } from "./systems/new/done/page";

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
    ],
  },
] satisfies RouteObject[];
