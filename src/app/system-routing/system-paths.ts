import type { AppPath } from "../paths";

export const SYSTEM_ROUTE_PATTERNS = {
  workspaceSystemNewReport:
    "workspace/:workspaceName/systems/:systemId/reports/new",
  workspaceIdSystemNewReport:
    "workspaces/:workspaceId/systems/:systemId/reports/new",
} as const;

export const SYSTEM_PATHS = {
  workspaceSystemNewReport: (
    workspaceName: string,
    systemId: string,
  ): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/reports/new`,
  workspaceIdSystemNewReport: (
    workspaceId: string,
    systemId: string,
  ): AppPath =>
    `/workspaces/${encodeURIComponent(workspaceId)}/systems/${encodeURIComponent(systemId)}/reports/new`,
} as const;
