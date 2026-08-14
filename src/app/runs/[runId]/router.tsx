import type { RouteObject } from "react-router-dom";
import { RunDetailPage } from "./page";

export const runRoutes = [
  {
    path: "runs/:runId",
    element: <RunDetailPage />,
  },
] satisfies RouteObject[];
