import { APP_PATHS } from "../../../paths";
import { runSetupPathForSystem } from "../../../runs/new/run-setup-system-path";
import { workspaceIdSystemPath } from "../../../workspace-id-system-path";

const systemRunHistoryPathPattern =
  /^\/(?:workspaces?\/[^/?#]+\/)?systems\/[^/?#]+\/runs\/history(?:\?[^#]*)?$/;

export function systemRunDetailPath(
  workspaceName: string | undefined,
  systemId: string,
  runId: string,
  returnTo?: string,
  workspaceId?: string,
) {
  const runPath = workspaceId
    ? workspaceIdSystemPath(
        workspaceId,
        systemId,
        `runs/${encodeURIComponent(runId)}`,
      )
    : workspaceName
      ? APP_PATHS.workspaceSystemRun(workspaceName, systemId, runId)
      : APP_PATHS.systemRun(systemId, runId);

  return returnTo
    ? `${runPath}?returnTo=${encodeURIComponent(returnTo)}`
    : runPath;
}

export function systemRunsPath(
  workspaceName: string | undefined,
  systemId: string,
  workspaceId?: string,
) {
  return workspaceId
    ? workspaceIdSystemPath(workspaceId, systemId, "runs")
    : workspaceName
      ? APP_PATHS.workspaceSystemRuns(workspaceName, systemId)
      : APP_PATHS.systemRuns(systemId);
}

export function systemNewRunPath(
  workspaceName: string | undefined,
  systemId: string,
  workspaceId?: string,
) {
  return workspaceId
    ? workspaceIdSystemPath(workspaceId, systemId, "runs/new")
    : workspaceName
      ? `${APP_PATHS.workspaceSystemRuns(workspaceName, systemId)}/new`
      : runSetupPathForSystem(undefined, systemId);
}

export function systemRunHistoryPath(
  workspaceName: string | undefined,
  systemId: string,
  workspaceId?: string,
) {
  return workspaceId
    ? workspaceIdSystemPath(workspaceId, systemId, "runs/history")
    : workspaceName
      ? APP_PATHS.workspaceSystemRunHistory(workspaceName, systemId)
      : APP_PATHS.systemRunHistory(systemId);
}

export function systemRunHistoryReturnPath(
  returnTo: string | null,
  fallback: string,
): string {
  return returnTo && systemRunHistoryPathPattern.test(returnTo)
    ? returnTo
    : fallback;
}

export function systemFlowPath(
  workspaceName: string | undefined,
  flowId: string,
  workspaceId?: string,
  systemId?: string | null,
) {
  return workspaceId && systemId
    ? workspaceIdSystemPath(
        workspaceId,
        systemId,
        `flows/${encodeURIComponent(flowId)}`,
      )
    : workspaceName
      ? APP_PATHS.workspaceFlow(workspaceName, flowId)
      : APP_PATHS.flow(flowId);
}
