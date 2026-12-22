import { APP_PATHS } from "../../../app/paths";

export function systemDashboardPath(
  workspaceName: string | null,
  systemId: string,
) {
  // screenshot-policy: nonvisual-navigation-rewire
  return workspaceName
    ? APP_PATHS.workspaceSystem(workspaceName, systemId)
    : APP_PATHS.system(systemId);
}
