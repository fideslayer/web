import { APP_PATHS } from "../paths";

export function runSetupPathForFlow(
  workspaceName: string | undefined,
  flowId: string,
  returnTo?: string,
): string {
  const runSetupPath = workspaceName
    ? APP_PATHS.workspaceNewRun(workspaceName)
    : APP_PATHS.newRun;
  const searchParameters = new URLSearchParams({ flow: flowId });

  if (returnTo) searchParameters.set("returnTo", returnTo);

  return `${runSetupPath}?${searchParameters}`;
}
