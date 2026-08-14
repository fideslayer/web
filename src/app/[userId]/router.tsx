import type { RouteObject } from "react-router-dom";
import { NewWorkspacePage } from "./workspace/new/page";

export const userRoutes = [
  {
    path: ":userId",
    children: [{ path: "workspace/new", element: <NewWorkspacePage /> }],
  },
] satisfies RouteObject[];
