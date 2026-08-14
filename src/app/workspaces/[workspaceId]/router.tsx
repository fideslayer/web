import type { RouteObject } from "react-router-dom";
import { NewSystemFlowPage } from "./systems/[systemId]/flow/new/page";

export const workspaceRoutes = [
  {
    path: "workspaces/:workspaceId",
    children: [
      {
        path: "systems/:systemId/flow/new",
        element: <NewSystemFlowPage />,
      },
    ],
  },
] satisfies RouteObject[];
