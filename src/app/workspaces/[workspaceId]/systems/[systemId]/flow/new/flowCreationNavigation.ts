import { workspaceUrlSegment } from "../../../../../../../auth/workspace-url";
import { APP_PATHS } from "../../../../../../../app/paths";

type WorkspaceReference = {
  id: string;
  name: string;
};

export function flowCreationReturnPath(
  workspaces: WorkspaceReference[],
  workspaceId: string | undefined,
  systemId: string,
) {
  const workspace = workspaces.find(({ id }) => id === workspaceId);

  return workspace
    ? APP_PATHS.workspaceSystemFlows(
        workspaceUrlSegment(workspace.name),
        systemId,
      )
    : APP_PATHS.systemFlows(systemId);
}
