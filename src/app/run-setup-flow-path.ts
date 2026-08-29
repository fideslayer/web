import { APP_PATHS } from "./paths";

export function runSetupPathForFlow(
  workspaceName: string | undefined,
  flowId: string,
): string {
  const runSetupPath = workspaceName
    ? APP_PATHS.workspaceNewRun(workspaceName)
    : APP_PATHS.newRun;

  return `${runSetupPath}?flow=${encodeURIComponent(flowId)}`;
}
