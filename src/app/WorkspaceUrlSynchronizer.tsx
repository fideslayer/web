import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuthSession } from "../auth/auth-session-context";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";
import { APP_PATHS } from "./paths";

export function WorkspaceUrlSynchronizer() {
  const { workspaceName } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const authSession = useAuthSession();
  const isNewWorkspaceRoute =
    authSession !== null &&
    location.pathname === APP_PATHS.newWorkspace(authSession.userId);
  const isWorkspaceScopedRoute =
    location.pathname.startsWith("/workspaces/") ||
    /\/[^/]+\/workspace\/new$/.test(location.pathname);
  const isAssistantRoute = location.pathname === "/assistant";
  const isSystemCreationRoute = location.pathname.startsWith(APP_PATHS.newSystem);
  const {
    isLoading,
    isSuccess,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    workspaces,
  } = useWorkspaceContext();

  useEffect(() => {
    if (isLoading || !isSuccess) return;

    if (workspaces.length === 0 && authSession && !isNewWorkspaceRoute) {
      void navigate(
        `${APP_PATHS.newWorkspace(authSession.userId)}${location.search}${location.hash}`,
        { replace: true },
      );
      return;
    }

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
      !isSystemCreationRoute &&
      (!workspaceName || workspaceName !== workspaceUrlSegment(workspace.name))
    ) {
      void navigate(`${workspacePath}${location.search}${location.hash}`, {
        replace: true,
      });
    }
  }, [
    isAssistantRoute,
    authSession,
    isLoading,
    isNewWorkspaceRoute,
    isSuccess,
    isSystemCreationRoute,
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
