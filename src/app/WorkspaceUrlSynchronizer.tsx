import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuthSession } from "../auth/auth-session-context";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";
import { APP_PATHS } from "./paths";

export function isWorkspaceSelectionPath(pathname: string) {
  return pathname === APP_PATHS.home;
}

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
    location.pathname.startsWith("/workspace/") ||
    location.pathname.startsWith("/systems/") ||
    /\/[^/]+\/workspace\/new$/.test(location.pathname);
  const isAssistantRoute = location.pathname === "/assistant";
  const isStaticProductRoute =
    location.pathname === APP_PATHS.releaseReview ||
    location.pathname === APP_PATHS.confidenceSpeedometer ||
    location.pathname === APP_PATHS.settings ||
    location.pathname.startsWith("/runs/") ||
    location.pathname.startsWith("/user-settings");
  // prettier-ignore
  const isLegacySystemCreationRoute = location.pathname.startsWith("/systems/new");
  const isLegacyWorkspaceResourceRoute =
    location.pathname.startsWith("/flows") ||
    location.pathname.startsWith("/reports") ||
    location.pathname === APP_PATHS.newRun;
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
    if (isLegacySystemCreationRoute) {
      void navigate(
        `${workspacePath}${location.pathname}${location.search}${location.hash}`,
        { replace: true },
      );
      return;
    }
    if (isLegacyWorkspaceResourceRoute) {
      void navigate(
        `${workspacePath}${location.pathname}${location.search}${location.hash}`,
        { replace: true },
      );
      return;
    }
    if (
      !isWorkspaceSelectionPath(location.pathname) &&
      !isWorkspaceScopedRoute &&
      !isAssistantRoute &&
      !isStaticProductRoute &&
      (!workspaceName || workspaceName !== workspaceUrlSegment(workspace.name))
    ) {
      void navigate(`${workspacePath}${location.search}${location.hash}`, {
        replace: true,
      });
    }
  }, [
    isAssistantRoute,
    isStaticProductRoute,
    authSession,
    isLoading,
    isNewWorkspaceRoute,
    isSuccess,
    isLegacySystemCreationRoute,
    isLegacyWorkspaceResourceRoute,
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
