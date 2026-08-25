import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace-url";

export function useWorkspaceReportScope() {
  const { workspaceName } = useParams();
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  const workspace = useMemo(
    () =>
      workspaceName
        ? workspaces.find(
            ({ name }) => workspaceUrlSegment(name) === workspaceName,
          )
        : workspaces.find(({ id }) => id === selectedWorkspaceId),
    [selectedWorkspaceId, workspaceName, workspaces],
  );

  return {
    workspaceId: workspace?.id ?? "",
    workspaceName: workspaceName ?? "",
  };
}
