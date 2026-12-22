import { workspaceUrlSegment } from "../../auth/workspace/workspace-url";

type RouteWorkspace = {
  id: string;
  name: string;
};

type RouteWorkspaceSelection = {
  selectedWorkspaceId: string | null;
  workspaceName?: string;
  workspaces: RouteWorkspace[];
};

export function workspaceIdForRoute({
  selectedWorkspaceId,
  workspaceName,
  workspaces,
}: RouteWorkspaceSelection): string | null {
  if (!workspaceName) return selectedWorkspaceId;

  return (
    workspaces.find(
      (workspace) => workspaceUrlSegment(workspace.name) === workspaceName,
    )?.id ?? null
  );
}
