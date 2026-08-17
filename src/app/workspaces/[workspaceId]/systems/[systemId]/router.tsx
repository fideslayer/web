import type { RouteObject } from "react-router-dom";
import { SystemFlowPage } from "./flow/page";
import { NewSystemFlowPage } from "./flow/new/page";

export const systemRoutes = [
  {
    path: "systems/:systemId",
    children: [
      { path: "flow", element: <SystemFlowPage /> },
      { path: "flow/new", element: <NewSystemFlowPage /> },
    ],
  },
] satisfies RouteObject[];
