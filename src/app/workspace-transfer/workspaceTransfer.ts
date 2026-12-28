import { useCallback } from "react";
import { workspaceApi } from "../../api-modules/apiWorkspace";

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

  const planWorkspaceImport = useCallback(
    (document: unknown) =>
      workspaceApi.planWorkspaceImport(requireWorkspaceId(), document),
    [requireWorkspaceId],
  );

  const decideWorkspaceImport = useCallback(
    (planId: string, decision: "approve" | "deny") =>
      workspaceApi.decideWorkspaceImport(
        requireWorkspaceId(),
        planId,
        decision,
      ),
    [requireWorkspaceId],
  );

  return { decideWorkspaceImport, exportWorkspace, planWorkspaceImport };
}
