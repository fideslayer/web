export const ROUTE_PATTERNS = {
  home: "",
  newSystem: "systems/new",
  systemCreationDone: "systems/new/done",
  systemFlows: "systems/:systemId/flows",
  systemFlow: "systems/:systemId/flows/:flowId",
  systemRuns: "systems/:systemId/runs",
  systemRun: "systems/:systemId/runs/:runId",
  systemEnvironments: "systems/:systemId/environments",
  systemEnvironment: "systems/:systemId/environments/:environmentKey",
  system: "systems/:systemId",
  newFlowGoal: "flows/new/goal",
  newFlowSystem: "flows/new/system",
  newFlow: "flows/new",
  newRun: "runs/new",
  reports: "reports",
  newReport: "reports/new",
  report: "reports/:reportId",
  run: "runs/:runId",
  settings: "settings",
  userSettings: "user-settings",
  releaseReview: "release-review",
  assistant: "assistant",
  onboarding: "onboarding",
  confidenceSpeedometer: "confidence-speedometer",
} as const;

export type PageRoute = keyof typeof ROUTE_PATTERNS;
export const APP_PATHS = {
  home: "/",
  newSystem: "/systems/new",
  systemCreationDone: (systemId: string, alreadyExisted = false) =>
    `/systems/new/done?systemId=${encodeURIComponent(systemId)}${alreadyExisted ? "&alreadyExisted=true" : ""}`,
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
} as const;
