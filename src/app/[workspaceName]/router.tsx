import type { RouteObject } from "react-router-dom";
import { AppLayout } from "../layout";
import { HomePage } from "../page";

export const workspaceNameRoutes = [
  {
    path: "/:workspaceName",
    element: <AppLayout />,
    children: [{ index: true, element: <HomePage /> }],
  },
] satisfies RouteObject[];
