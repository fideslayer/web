import type { RouteObject } from "react-router-dom";
import { HomePage } from "../page";

export const workspaceNameRoutes = [
  {
    path: ":workspaceName",
    element: <HomePage />,
  },
] satisfies RouteObject[];
