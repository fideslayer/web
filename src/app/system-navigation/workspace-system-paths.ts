import type { AppPath } from "../paths";

export const WORKSPACE_SYSTEM_ROUTE_PATTERNS = {
  workspaceRuns: ":workspaceName/runs",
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
} as const;

export const WORKSPACE_SYSTEM_PATHS = {
  workspaceRuns: (workspaceName: string): AppPath =>
    `/${encodeURIComponent(workspaceName)}/runs`,
  workspaceSystem: (workspaceName: string, systemId: string): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}`,
  workspaceSystemFlows: (workspaceName: string, systemId: string): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/flows`,
  workspaceSystemReports: (workspaceName: string, systemId: string): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/reports`,
  workspaceSystemEnvironments: (
    workspaceName: string,
    systemId: string,
  ): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/environments`,
  workspaceSystemSettings: (workspaceName: string, systemId: string): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/settings`,
  workspaceSystemRuns: (workspaceName: string, systemId: string): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/runs`,
  workspaceSystemRunHistory: (
    workspaceName: string,
    systemId: string,
  ): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/runs/history`,
  workspaceSystemRun: (
    workspaceName: string,
    systemId: string,
    runId: string,
  ): AppPath =>
    `/workspace/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/runs/${encodeURIComponent(runId)}`,
} as const;
