import type { AppPath } from "./paths";

export const SYSTEM_ROUTE_PATTERNS = {
  newSystemFlowWithReport: "workspaces/:workspaceId/systems/:systemId/flow/new",
  systemNewReport: "systems/:systemId/reports/new",
  workspaceIdSystemNewReport:
    "workspaces/:workspaceId/systems/:systemId/reports/new",
} as const;

export const SYSTEM_PATHS = {
  newSystemFlowWithReport: (
    workspaceId: string,
    systemId: string,
    reportId: string,
  ): AppPath =>
    `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/flow/new?report=${encodeURIComponent(reportId)}`,
  systemNewReport: (systemId: string): AppPath =>
    `/systems/${encodeURIComponent(systemId)}/reports/new`,
  workspaceIdSystemNewReport: (
    workspaceId: string,
    systemId: string,
  ): AppPath =>
    `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/reports/new`,
} as const;
