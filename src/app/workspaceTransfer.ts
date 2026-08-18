import { useCallback } from "react";
import { workspaceApi } from "../apiWorkspace";

interface WorkspaceTransferProperties {
  workspaceId: string | null;
}

export function useWorkspaceTransfer({
  workspaceId,
}: WorkspaceTransferProperties) {
  const requireWorkspaceId = useCallback(() => {
    if (!workspaceId) {
      throw new Error("Your session does not include a workspace claim.");
    }
    return workspaceId;
  }, [workspaceId]);

  const exportWorkspace = useCallback(
    () => workspaceApi.exportWorkspace(requireWorkspaceId()),
    [requireWorkspaceId],
  );

  const importWorkspace = useCallback(
    async (snapshot: unknown) =>
      workspaceApi.importWorkspace(requireWorkspaceId(), snapshot),
    [requireWorkspaceId],
  );

  return { exportWorkspace, importWorkspace };
}
