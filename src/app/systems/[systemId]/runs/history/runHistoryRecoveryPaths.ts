import { newSystemFlowPath } from "../../../../navigation-paths/flow-navigation";
import { workspaceIdForRoute } from "../../../../workspace-routing/route-workspace";

type RunHistoryRecoveryPathInput = {
  selectedWorkspaceId: string | null;
  systemId: string;
  workspaceName: string | undefined;
  workspaces: { id: string; name: string }[];
};

export function newSystemFlowPathForRunHistory({
  selectedWorkspaceId,
  systemId,
  workspaceName,
  workspaces,
}: RunHistoryRecoveryPathInput) {
  const workspaceId = workspaceIdForRoute({
    selectedWorkspaceId,
    workspaceName,
    workspaces,
  });

  return newSystemFlowPath(workspaceName, workspaceId, systemId);
}
