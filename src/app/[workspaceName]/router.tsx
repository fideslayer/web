import { lazy, Suspense } from "react";
import type { RouteObject } from "react-router-dom";
import { ConfidenceSpeedometerPage } from "../../components/ConfidenceSpeedometer/ConfidenceSpeedometerPage";
import { AppLayout } from "../layout";
import { OnboardingPage } from "../onboarding-page";
import { HomePage } from "../page";
import { workspaceRoutes } from "../workspaces/[workspaceId]/router";
import { FlowPage } from "../flows/[flowId]/page";
import { NewRunPage } from "../runs/new/page";
import { ReportsPage } from "../reports/page";
import { NewReportPage } from "../reports/new/page";
import { reportRoutes } from "../reports/[reportId]/router";
import { ReleaseReviewPage } from "../release-review/page";
import { runRoutes } from "../runs/[runId]/router";
import { SettingsPageRoute } from "../settings/page";
import { systemRoutes } from "../systems/[systemId]/router";
import { UserSettingsPageRoute } from "../user-settings/page";
import { TokenAccessPage } from "../user-settings/token-access/page";
import { NewSystemPage } from "./systems/new/page";
import { SystemCreationDonePage } from "./systems/new/done/page";

const AgentAssistantPage = lazy(async () => {
  const module = await import("../../components/UserFacingAgent");
  return { default: module.AgentAssistantPage };
});

export const workspaceNameRoutes = [
  {
    path: "/:workspaceName",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      ...systemRoutes,
      ...workspaceRoutes,
      { path: "flows/:flowId", element: <FlowPage /> },
      { path: "runs/new", element: <NewRunPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "reports/new", element: <NewReportPage /> },
      ...reportRoutes,
      ...runRoutes,
      { path: "settings", element: <SettingsPageRoute /> },
      { path: "user-settings", element: <UserSettingsPageRoute /> },
      { path: "user-settings/token-access", element: <TokenAccessPage /> },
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
      { path: "systems/new", element: <NewSystemPage /> },
      { path: "systems/new/done", element: <SystemCreationDonePage /> },
    ],
  },
] satisfies RouteObject[];
