import { literal } from "../type-assertions";
export const APP_PATHS = literal({
  home: "/",
  newSystem: "/systems/new",
  systemCreationDone: (systemId: string) =>
    `/systems/new/done?systemId=${encodeURIComponent(systemId)}`,
  newFlow: "/flows/new",
  newFlowSystem: "/flows/new/system",
  newFlowGoal: (systemId: string) =>
    `/flows/new/goal?systemId=${encodeURIComponent(systemId)}`,
  newRun: "/runs/new",
  reports: "/reports",
  newReport: "/reports/new",
  report: (reportId: string) => `/reports/${encodeURIComponent(reportId)}`,
  settings: "/settings",
  userSettings: "/user-settings",
  releaseReview: "/release-review",
  confidenceSpeedometer: "/confidence-speedometer",
  assistant: "/assistant",
  onboarding: "/onboarding",
  system: (systemId: string) => `/systems/${encodeURIComponent(systemId)}`,
  systemSchedules: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/schedules`,
  systemFlows: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/flows`,
  systemFlow: (systemId: string, flowId: string) =>
    `/systems/${encodeURIComponent(systemId)}/flows/${encodeURIComponent(flowId)}`,
  systemEnvironments: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/environments`,
  systemEnvironment: (systemId: string, environmentKey: string) =>
    `/systems/${encodeURIComponent(systemId)}/environments/${encodeURIComponent(environmentKey)}`,
  systemRuns: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/runs`,
  systemRun: (systemId: string, runId: string) =>
    `/systems/${encodeURIComponent(systemId)}/runs/${encodeURIComponent(runId)}`,
  run: (runId: string) => `/runs/${encodeURIComponent(runId)}`,
});
