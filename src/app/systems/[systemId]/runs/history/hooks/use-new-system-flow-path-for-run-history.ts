import { useWorkspaceContext } from "../../../../../../auth/workspace-context";
import { newSystemFlowPathForRunHistory } from "../runHistoryRecoveryPaths";

export function useNewSystemFlowPathForRunHistory(
  systemId: string,
  workspaceName: string | undefined,
) {
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  return newSystemFlowPathForRunHistory({
    selectedWorkspaceId,
    systemId,
    workspaceName,
    workspaces,
  });
}
