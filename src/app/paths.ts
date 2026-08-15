export const APP_PATHS = {
  home: "/",
  newSystem: (workspaceName?: string) =>
    workspaceName
      ? `/${encodeURIComponent(workspaceName)}/systems/new`
      : "/systems/new",
  systemCreationDone: (
    workspaceName: string,
    systemId: string,
    alreadyExisted = false,
  ) =>
    `/${encodeURIComponent(workspaceName)}/systems/new/done?systemId=${encodeURIComponent(systemId)}${
      alreadyExisted ? "&alreadyExisted=true" : ""
    }`,
  newSystemFlow: (workspaceId: string, systemId: string) =>
    `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/flow/new`,
  flow: (flowId: string) => `/flows/${encodeURIComponent(flowId)}`,
  newRun: "/runs/new",
  reports: "/reports",
  newReport: "/reports/new",
  report: (reportId: string) => `/reports/${encodeURIComponent(reportId)}`,
  settings: "/settings",
  userSettings: "/user-settings",
  newWorkspace: (userId: string) =>
    `/${encodeURIComponent(userId)}/workspace/new`,
  tokenAccess: "/user-settings/token-access",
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
