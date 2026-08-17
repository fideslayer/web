import type { RouteObject } from "react-router-dom";
import { systemRoutes } from "./systems/[systemId]/router";

export const workspaceRoutes = [
  {
    path: "workspaces/:workspaceId",
    children: [...systemRoutes],
  },
] satisfies RouteObject[];
