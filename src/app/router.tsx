import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "./layout";
import { HomePage } from "./page";
import { NewFlowPage } from "./flows/new/page";
import { RunDetailPage } from "./runs/[runId]/page";
import { SchedulesPage } from "./systems/[systemId]/schedules/page";
import { SettingsPageRoute } from "./settings/page";
import { SystemPage } from "./systems/[systemId]/page";
import { UserSettingsPageRoute } from "./user-settings/page";
import { EnvironmentsPage } from "./environments/page";
import { ReleaseReviewPage } from "./release-review/page";
import { ConfidenceSpeedometerPage } from "../components/ConfidenceSpeedometer/ConfidenceSpeedometerPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "systems/:systemId/flows", element: <HomePage /> },
      { path: "systems/:systemId/schedules", element: <SchedulesPage /> },
      { path: "systems/:systemId/runs", element: <HomePage /> },
      { path: "systems/:systemId/runs/:runId", element: <RunDetailPage /> },
      { path: "flows/new", element: <NewFlowPage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "settings", element: <SettingsPageRoute /> },
      { path: "user-settings", element: <UserSettingsPageRoute /> },
      { path: "environments", element: <EnvironmentsPage /> },
      { path: "systems/:systemId", element: <SystemPage /> },
      { path: "release-review", element: <ReleaseReviewPage /> },
      { path: "confidence-speedometer", element: <ConfidenceSpeedometerPage /> },
    ],
  },
]);
