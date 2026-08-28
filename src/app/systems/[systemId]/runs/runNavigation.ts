import { APP_PATHS } from "../../../paths";

export function systemRunDetailPath(
  workspaceName: string | undefined,
  systemId: string,
  runId: string,
) {
  return workspaceName
    ? APP_PATHS.workspaceSystemRun(workspaceName, systemId, runId)
    : APP_PATHS.systemRun(systemId, runId);
}

export function systemRunsPath(
  workspaceName: string | undefined,
  systemId: string,
) {
  return workspaceName
    ? APP_PATHS.workspaceSystemRuns(workspaceName, systemId)
    : APP_PATHS.systemRuns(systemId);
}

export function systemFlowPath(
  workspaceName: string | undefined,
  flowId: string,
) {
  return workspaceName
    ? APP_PATHS.workspaceFlow(workspaceName, flowId)
    : APP_PATHS.flow(flowId);
}
