import type { RouteObject } from "react-router-dom";
import { EditReportPage } from "./page";

export const reportRoutes = [
  {
    path: "reports/:reportId",
    element: <EditReportPage />,
  },
] satisfies RouteObject[];
