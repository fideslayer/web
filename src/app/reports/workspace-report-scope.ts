import { useMemo } from "react";
import { useParams } from "next/navigation";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace/workspace-url";

type Workspace = {
  id: string;
  name: string;
};

type WorkspaceReportScopeSelection = {
  routeWorkspaceId?: string;
  selectedWorkspaceId: string | null;
  workspaceName?: string;
  workspaces: Workspace[];
};

export function workspaceReportScope({
  routeWorkspaceId,
  selectedWorkspaceId,
  workspaceName,
  workspaces,
}: WorkspaceReportScopeSelection) {
  if (routeWorkspaceId)
    return { workspaceId: routeWorkspaceId, workspaceName: "" };

  const workspace = workspaceName
    ? workspaces.find(({ name }) => workspaceUrlSegment(name) === workspaceName)
    : workspaces.find(({ id }) => id === selectedWorkspaceId);

  return {
    workspaceId: workspace?.id ?? "",
    workspaceName: workspaceName ?? "",
  };
}

export function useWorkspaceReportScope() {
  const { workspaceId: routeWorkspaceId, workspaceName } =
    useParams<Record<string, string>>() ?? {};
  const { selectedWorkspaceId, workspaces } = useWorkspaceContext();
  return useMemo(
    () =>
      workspaceReportScope({
        routeWorkspaceId,
        selectedWorkspaceId,
        workspaceName,
        workspaces,
      }),
    [routeWorkspaceId, selectedWorkspaceId, workspaceName, workspaces],
  );
}
