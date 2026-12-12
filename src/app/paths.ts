import { SYSTEM_PATHS, SYSTEM_ROUTE_PATTERNS } from "./system-paths";

const ROUTE_PATTERNS = {
  home: "",
  newSystem: ":workspaceName/systems/new",
  systemCreationDone: ":workspaceName/systems/new/done",
  ...SYSTEM_ROUTE_PATTERNS,
  newSystemFlow: "workspaces/:workspaceId/systems/:systemId/flow/new",
  newWorkspaceFlow: "workspace/:workspaceName/systems/:systemId/flow/new",
  newSystemFlowWithReport: "workspaces/:workspaceId/systems/:systemId/flow/new",
  flow: "flows/:flowId",
  workspaceFlow: ":workspaceName/flows/:flowId",
  newRun: "runs/new",
  reports: "reports",
  newReport: "reports/new",
  report: "reports/:reportId",
  workspaceNewRun: ":workspaceName/runs/new",
  workspaceReports: ":workspaceName/reports",
  workspaceNewReport: ":workspaceName/reports/new",
  workspaceReport: ":workspaceName/reports/:reportId",
  settings: ":workspaceName/settings",
  userSettings: "user-settings",
  newWorkspace: ":userId/workspace/new",
  tokenAccess: "user-settings/token-access",
  releaseReview: "release-review",
  confidenceSpeedometer: "confidence-speedometer",
  assistant: "assistant",
  dynamicDashboard: "dynamic-dashboard",
  onboarding: "onboarding",
  workspaceSystem: "workspace/:workspaceName/systems/:systemId",
  workspaceSystemFlows: "workspace/:workspaceName/systems/:systemId/flows",
  workspaceSystemReports: "workspace/:workspaceName/systems/:systemId/reports",
  workspaceSystemEnvironments:
    "workspace/:workspaceName/systems/:systemId/environments",
  workspaceSystemSettings:
    "workspace/:workspaceName/systems/:systemId/settings",
  workspaceSystemRuns: "workspace/:workspaceName/systems/:systemId/runs",
  workspaceSystemRunHistory:
    "workspace/:workspaceName/systems/:systemId/runs/history",
  workspaceSystemRun: "workspace/:workspaceName/systems/:systemId/runs/:runId",
  system: "systems/:systemId",
  systemFlows: "systems/:systemId/flows",
  systemReports: "systems/:systemId/reports",
  systemEnvironments: "systems/:systemId/environments",
  systemSettings: "systems/:systemId/settings",
  systemRuns: "systems/:systemId/runs",
  systemRunHistory: "systems/:systemId/runs/history",
  systemRun: "systems/:systemId/runs/:runId",
  run: "runs/:runId",
} as const;

export type PageRoute = keyof typeof ROUTE_PATTERNS;
type ReplaceRouteParameters<Pattern extends string> =
  Pattern extends `${infer Prefix}:${string}/${infer Suffix}`
    ? `${Prefix}${string}/${ReplaceRouteParameters<Suffix>}`
    : Pattern extends `${infer Prefix}:${string}`
      ? `${Prefix}${string}`
      : Pattern;

type RoutePath =
  (typeof ROUTE_PATTERNS)[PageRoute] extends infer Pattern extends string
    ? Pattern extends ""
      ? "/"
      : `/${ReplaceRouteParameters<Pattern>}`
    : never;

export type AppPath = RoutePath | `${RoutePath}?${string}`;

type PathBuilder = (...arguments_: never[]) => AppPath;
export const APP_PATHS = {
  home: "/",
  newSystem: (workspaceName: string) =>
    `/${encodeURIComponent(workspaceName)}/systems/new`,
  systemCreationDone: (
    workspaceName: string,
    systemId: string,
    alreadyExisted = false,
  ) =>
    `/${encodeURIComponent(workspaceName)}/systems/new/done?systemId=${encodeURIComponent(systemId)}${
      alreadyExisted ? "&alreadyExisted=true" : ""
    }`,
  ...SYSTEM_PATHS,
  newSystemFlow: (workspaceId: string, systemId: string) =>
    `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/flow/new`,
  newWorkspaceFlow: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/flow/new`,
  newSystemFlowWithReport: (
    workspaceId: string,
    systemId: string,
    reportId: string,
  ) =>
    `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/flow/new?report=${encodeURIComponent(reportId)}`,
  flow: (flowId: string) => `/flows/${encodeURIComponent(flowId)}`,
  workspaceFlow: (workspaceName: string, flowId: string) =>
    `/${encodeURIComponent(workspaceName)}/flows/${encodeURIComponent(flowId)}`,
  newRun: "/runs/new",
  reports: "/reports",
  newReport: "/reports/new",
  report: (reportId: string) => `/reports/${encodeURIComponent(reportId)}`,
  workspaceNewRun: (workspaceName: string) =>
    `/${encodeURIComponent(workspaceName)}/runs/new`,
  workspaceReports: (workspaceName: string) =>
    `/${encodeURIComponent(workspaceName)}/reports`,
  workspaceNewReport: (workspaceName: string) =>
    `/${encodeURIComponent(workspaceName)}/reports/new`,
  workspaceReport: (workspaceName: string, reportId: string) =>
    `/${encodeURIComponent(workspaceName)}/reports/${encodeURIComponent(reportId)}`,
  settings: (slug: string) => `/${encodeURIComponent(slug)}/settings`,
  userSettings: "/user-settings",
  newWorkspace: (userId: string) =>
    `/${encodeURIComponent(userId)}/workspace/new`,
  tokenAccess: "/user-settings/token-access",
  releaseReview: "/release-review",
  confidenceSpeedometer: "/confidence-speedometer",
  assistant: "/assistant",
  dynamicDashboard: "/dynamic-dashboard",
  onboarding: "/onboarding",
  workspaceSystem: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}`,
  workspaceSystemFlows: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/flows`,
  workspaceSystemReports: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/reports`,
  workspaceSystemEnvironments: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/environments`,
  workspaceSystemSettings: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/settings`,
  workspaceSystemRuns: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/runs`,
  workspaceSystemRunHistory: (workspaceName: string, systemId: string) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/runs/history`,
  workspaceSystemRun: (
    workspaceName: string,
    systemId: string,
    runId: string,
  ) =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/runs/${encodeURIComponent(runId)}`,
  system: (systemId: string) => `/systems/${encodeURIComponent(systemId)}`,
  systemFlows: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/flows`,
  systemReports: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/reports`,
  systemEnvironments: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/environments`,
  systemSettings: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/settings`,
  systemRuns: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/runs`,
  systemRunHistory: (systemId: string) =>
    `/systems/${encodeURIComponent(systemId)}/runs/history`,
  systemRun: (systemId: string, runId: string) =>
    `/systems/${encodeURIComponent(systemId)}/runs/${encodeURIComponent(runId)}`,
  run: (runId: string) => `/runs/${encodeURIComponent(runId)}`,
} as const satisfies Record<PageRoute, AppPath | PathBuilder>;
