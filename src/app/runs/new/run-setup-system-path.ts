import { APP_PATHS } from "../../paths";

export function runSetupPathForSystem(
  workspaceName: string | undefined,
  systemId: string,
): string {
  const path = workspaceName
    ? APP_PATHS.workspaceNewRun(workspaceName)
    : APP_PATHS.newRun;

  return `${path}?system=${encodeURIComponent(systemId)}`;
}
