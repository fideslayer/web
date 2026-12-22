import { workspaceUrlSegment } from "../../../../../../../auth/workspace/workspace-url";
import { APP_PATHS } from "../../../../../../../app/paths";

type WorkspaceReference = {
  id: string;
  name: string;
};

export function flowCreationReturnPath(
  workspaces: WorkspaceReference[],
  workspaceId: string | undefined,
  workspaceName: string | undefined,
  systemId: string,
  isNamedWorkspaceRoute = false,
) {
  if (workspaceName && isNamedWorkspaceRoute)
    return `/${encodeURIComponent(workspaceName)}/systems/${encodeURIComponent(systemId)}/flows`;

  if (workspaceName)
    return APP_PATHS.workspaceSystemFlows(workspaceName, systemId);

  const workspace = workspaces.find(({ id }) => id === workspaceId);

  return workspace
    ? APP_PATHS.workspaceSystemFlows(
        workspaceUrlSegment(workspace.name),
        systemId,
      )
    : APP_PATHS.systemFlows(systemId);
}
