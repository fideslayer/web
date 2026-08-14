import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";

export function WorkspaceUrlSynchronizer() {
  const { workspaceName } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isWorkspaceScopedRoute =
    location.pathname.startsWith("/workspaces/") ||
    /\/[^/]+\/workspace\/new$/.test(location.pathname);
  const isAssistantRoute = location.pathname === "/assistant";
  const { isLoading, selectedWorkspaceId, setSelectedWorkspaceId, workspaces } =
    useWorkspaceContext();

  useEffect(() => {
    if (isLoading) return;

    const workspace = workspaceName
      ? workspaces.find(
          ({ name }) => workspaceUrlSegment(name) === workspaceName,
        )
      : (workspaces.find(({ id }) => id === selectedWorkspaceId) ??
        workspaces[0]);
    if (!workspace) return;

    if (workspace.id !== selectedWorkspaceId) {
      setSelectedWorkspaceId(workspace.id);
    }

    const workspacePath = `/${workspaceUrlSegment(workspace.name)}`;
    if (
      !isWorkspaceScopedRoute &&
      !isAssistantRoute &&
      (!workspaceName || workspaceName !== workspaceUrlSegment(workspace.name))
    ) {
      void navigate(`${workspacePath}${location.search}${location.hash}`, {
        replace: true,
      });
    }
  }, [
    isAssistantRoute,
    isLoading,
    isWorkspaceScopedRoute,
    location.hash,
    location.search,
    navigate,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    workspaceName,
    workspaces,
  ]);

  return null;
}
