import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import { ConfidenceSpeedometerPage } from "../components/ConfidenceSpeedometer/ConfidenceSpeedometerPage";
import { EnvironmentsPage } from "./environments/page";
import { AppLayout } from "./layout";
import { OnboardingPage } from "./onboarding-page";
import { HomePage } from "./page";
import { NewFlowPage } from "./flows/new/page";
import { NewFlowGoalPage } from "./flows/new/goal/page";
import { NewFlowSystemPage } from "./flows/new/system/page";
import { NewSystemFlowPage } from "./workspaces/[workspaceId]/systems/[systemId]/flow/new/page";
import { NewRunPage } from "./runs/new/page";
import { ReportsPage } from "./reports/page";
import { NewReportPage } from "./reports/new/page";
import { EditReportPage } from "./reports/[reportId]/page";
import { ReleaseReviewPage } from "./release-review/page";
import { RunDetailPage } from "./runs/[runId]/page";
import { SettingsPageRoute } from "./settings/page";
import { SystemPage } from "./systems/[systemId]/page";
import { NewSystemPage } from "./systems/new/page";
import { SystemCreationDonePage } from "./systems/new/done/page";
import { UserSettingsPageRoute } from "./user-settings/page";
import { TokenAccessPage } from "./user-settings/token-access/page";

const AgentAssistantPage = lazy(async () => {
  const module = await import("../components/UserFacingAgent");
  return { default: module.AgentAssistantPage };
});

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "systems/new/done", element: <SystemCreationDonePage /> },
      { path: "systems/new", element: <NewSystemPage /> },
      { path: "systems/:systemId/flows", element: <HomePage /> },
      { path: "systems/:systemId/runs", element: <HomePage /> },
      { path: "systems/:systemId/runs/:runId", element: <RunDetailPage /> },
      { path: "flows/new/goal", element: <NewFlowGoalPage /> },
      { path: "flows/new/system", element: <NewFlowSystemPage /> },
      { path: "flows/new", element: <NewFlowPage /> },
      {
        path: "workspaces/:workspaceId/systems/:systemId/flow/new",
        element: <NewSystemFlowPage />,
      },
      { path: "runs/new", element: <NewRunPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "reports/new", element: <NewReportPage /> },
      { path: "reports/:reportId", element: <EditReportPage /> },
      { path: "runs/:runId", element: <RunDetailPage /> },
      { path: "settings", element: <SettingsPageRoute /> },
      { path: "user-settings", element: <UserSettingsPageRoute /> },
      { path: "user-settings/token-access", element: <TokenAccessPage /> },
      { path: "systems/:systemId/environments", element: <EnvironmentsPage /> },
      { path: "systems/:systemId", element: <SystemPage /> },
      { path: "release-review", element: <ReleaseReviewPage /> },
      {
        path: "assistant",
        element: (
          <Suspense fallback={null}>
            <AgentAssistantPage />
          </Suspense>
        ),
      },
      { path: "onboarding", element: <OnboardingPage /> },
      {
        path: "confidence-speedometer",
        element: <ConfidenceSpeedometerPage />,
      },
    ],
  },
  {
    path: "/:workspaceName",
    element: <AppLayout />,
    children: [{ index: true, element: <HomePage /> }],
  },
]);
