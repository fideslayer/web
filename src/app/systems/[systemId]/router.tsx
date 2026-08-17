import type { RouteObject } from "react-router-dom";
import { HomePage } from "../../page";
import { RunDetailPage } from "../../runs/[runId]/page";
import { SystemPage } from "./page";

export const systemRoutes = [
  {
    path: "systems/:systemId",
    children: [
      { index: true, element: <SystemPage /> },
      { path: "flows", element: <HomePage /> },
      { path: "runs", element: <HomePage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
    ],
  },
] satisfies RouteObject[];
