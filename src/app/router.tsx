import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./layout";
import { HomePage } from "./page";
import { NewFlowPage } from "./flows/new/page";
import { RunDetailPage } from "./runs/[runId]/page";
import { SchedulesPage } from "./schedules/page";
import { SettingsPageRoute } from "./settings/page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "flows/new", element: <NewFlowPage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "settings", element: <SettingsPageRoute /> },
      { path: "schedules", element: <SchedulesPage /> },
    ],
  },
]);
