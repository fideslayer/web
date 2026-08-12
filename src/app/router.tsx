import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, type RouteObject } from "react-router-dom";
import { ConfidenceSpeedometerPage } from "../components/ConfidenceSpeedometer/ConfidenceSpeedometerPage";
import { EnvironmentsPage } from "./environments/page";
import { NewFlowGoalPage } from "./flows/new/goal/page";
import { NewFlowPage } from "./flows/new/page";
import { NewFlowSystemPage } from "./flows/new/system/page";
import { AppLayout } from "./layout";
import { OnboardingPage } from "./onboarding-page";
import { HomePage } from "./page";
import { type PageRoute } from "./paths";
import { ReleaseReviewPage } from "./release-review/page";
import { EditReportPage } from "./reports/[reportId]/page";
import { NewReportPage } from "./reports/new/page";
import { ReportsPage } from "./reports/page";
import { RunDetailPage } from "./runs/[runId]/page";
import { NewRunPage } from "./runs/new/page";
import { SettingsPageRoute } from "./settings/page";
import { SystemPage } from "./systems/[systemId]/page";
import { SystemCreationDonePage } from "./systems/new/done/page";
import { NewSystemPage } from "./systems/new/page";
import { UserSettingsPageRoute } from "./user-settings/page";

const AgentAssistantPage = lazy(async () => {
  const module = await import("../components/UserFacingAgent");
  return { default: module.AgentAssistantPage };
});

const pageElements = {
  home: <HomePage />,
  newSystem: <NewSystemPage />,
  systemCreationDone: <SystemCreationDonePage />,
  systemFlows: <HomePage />,
  systemFlow: <HomePage />,
  systemRuns: <HomePage />,
  systemRun: <RunDetailPage />,
  systemEnvironments: <EnvironmentsPage />,
  systemEnvironment: <EnvironmentsPage />,
  system: <SystemPage />,
  newFlowGoal: <NewFlowGoalPage />,
  newFlowSystem: <NewFlowSystemPage />,
  newFlow: <NewFlowPage />,
  newRun: <NewRunPage />,
  reports: <ReportsPage />,
  newReport: <NewReportPage />,
  report: <EditReportPage />,
  run: <RunDetailPage />,
  settings: <SettingsPageRoute />,
  userSettings: <UserSettingsPageRoute />,
  releaseReview: <ReleaseReviewPage />,
  assistant: (
    <Suspense fallback={null}>
      <AgentAssistantPage />
    </Suspense>
  ),
  onboarding: <OnboardingPage />,
  confidenceSpeedometer: <ConfidenceSpeedometerPage />,
} satisfies Record<PageRoute, ReactNode>;

const appChildren = [
  { index: true, element: pageElements.home },
  { path: "systems/new/done", element: pageElements.systemCreationDone },
  { path: "systems/new", element: pageElements.newSystem },
  { path: "systems/:systemId/flows/:flowId", element: pageElements.systemFlow },
  { path: "systems/:systemId/flows", element: pageElements.systemFlows },
  { path: "systems/:systemId/runs/:runId", element: pageElements.systemRun },
  { path: "systems/:systemId/runs", element: pageElements.systemRuns },
  {
    path: "systems/:systemId/environments/:environmentKey",
    element: pageElements.systemEnvironment,
  },
  {
    path: "systems/:systemId/environments",
    element: pageElements.systemEnvironments,
  },
  { path: "systems/:systemId", element: pageElements.system },
  { path: "flows/new/goal", element: pageElements.newFlowGoal },
  { path: "flows/new/system", element: pageElements.newFlowSystem },
  { path: "flows/new", element: pageElements.newFlow },
  { path: "runs/new", element: pageElements.newRun },
  { path: "reports", element: pageElements.reports },
  { path: "reports/new", element: pageElements.newReport },
  { path: "reports/:reportId", element: pageElements.report },
  { path: "runs/:runId", element: pageElements.run },
  { path: "settings", element: pageElements.settings },
  { path: "user-settings", element: pageElements.userSettings },
  { path: "release-review", element: pageElements.releaseReview },
  { path: "assistant", element: pageElements.assistant },
  { path: "onboarding", element: pageElements.onboarding },
  {
    path: "confidence-speedometer",
    element: pageElements.confidenceSpeedometer,
  },
] satisfies RouteObject[];

const appRoute = {
  children: appChildren,
  element: <AppLayout />,
} satisfies RouteObject;

export const router = createBrowserRouter([
  { ...appRoute, path: "/" },
  { ...appRoute, path: "/:workspaceName" },
]);
