import { APP_PATHS } from "../../../paths";

const systemRunHistoryPathPattern =
  /^\/(?:workspace\/[^/?#]+\/)?systems\/[^/?#]+\/runs\/history(?:\?[^#]*)?$/;

export function systemRunDetailPath(
  workspaceName: string | undefined,
  systemId: string,
  runId: string,
  returnTo?: string,
) {
  const runPath = workspaceName
    ? APP_PATHS.workspaceSystemRun(workspaceName, systemId, runId)
    : APP_PATHS.systemRun(systemId, runId);

  return returnTo
    ? `${runPath}?returnTo=${encodeURIComponent(returnTo)}`
    : runPath;
}

export function systemRunsPath(
  workspaceName: string | undefined,
  systemId: string,
) {
  return workspaceName
    ? APP_PATHS.workspaceSystemRuns(workspaceName, systemId)
    : APP_PATHS.systemRuns(systemId);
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
) {
  return workspaceName
    ? APP_PATHS.workspaceFlow(workspaceName, flowId)
    : APP_PATHS.flow(flowId);
}
