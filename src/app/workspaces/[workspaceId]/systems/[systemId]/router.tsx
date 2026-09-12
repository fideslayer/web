import type { RouteObject } from "react-router-dom";
import { systemRoutes as dashboardSystemRoutes } from "../../../../systems/[systemId]/router";
import { NewRunPage } from "../../../../runs/new/page";
import { SystemFlowPage } from "./flow/page";
import { NewSystemFlowPage } from "./flow/new/page";

const flowSystemRoutes = [
  {
    path: "systems/:systemId",
    children: [
      { path: "flow", element: <SystemFlowPage /> },
      { path: "flow/new", element: <NewSystemFlowPage /> },
    ],
  },
] satisfies RouteObject[];

const runSystemRoutes = [
  {
    path: "systems/:systemId",
    children: [{ path: "runs/new", element: <NewRunPage /> }],
  },
] satisfies RouteObject[];

export const systemRoutes = [
  ...dashboardSystemRoutes,
  ...flowSystemRoutes,
  ...runSystemRoutes,
] satisfies RouteObject[];
