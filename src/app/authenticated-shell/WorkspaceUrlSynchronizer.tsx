import { useEffect } from "react";
import {
  useParams,
  useRouter,
  usePathname,
  useSearchParams,
} from "next/navigation";
import { useAuthSession } from "../../auth/session/auth-session-context";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { workspaceUrlSegment } from "../../auth/workspace/workspace-url";
import { APP_PATHS } from "../paths";

export function isWorkspaceSelectionPath(pathname: string) {
  return pathname === APP_PATHS.home;
}

export function WorkspaceUrlSynchronizer() {
  const { workspaceName, workspaceId: routeWorkspaceId } =
    useParams<Record<string, string>>() ?? {};
  const pathname = usePathname() ?? "/";
  const routeSearch = useSearchParams()?.toString() ?? "";
  const search = routeSearch ? `?${routeSearch}` : "";
  const router = useRouter();
  const authSession = useAuthSession();
  const isNewWorkspaceRoute =
    authSession !== null &&
    pathname === APP_PATHS.newWorkspace(authSession.userId);
  const isWorkspaceScopedRoute =
    pathname.startsWith("/workspaces/") ||
    pathname.startsWith("/workspace/") ||
    pathname.startsWith("/systems/") ||
    /\/[^/]+\/workspace\/new$/.test(pathname);
  const isAssistantRoute = pathname === "/assistant";
  const isStaticProductRoute =
    pathname === APP_PATHS.dynamicDashboard ||
    pathname === APP_PATHS.releaseReview ||
    pathname === APP_PATHS.confidenceSpeedometer ||
    pathname === "/settings" || // bare /settings redirects in app/settings/page.next.tsx
    pathname.startsWith("/runs/") ||
    pathname.startsWith("/user-settings");
  // prettier-ignore
  const isLegacySystemCreationRoute = pathname.startsWith("/systems/new");
  const isLegacyWorkspaceResourceRoute =
    pathname.startsWith("/flows") ||
    pathname.startsWith("/reports") ||
    pathname === APP_PATHS.newRun;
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
      void router.replace(
        `${APP_PATHS.newWorkspace(authSession.userId)}${search}${globalThis.location.hash}`,
      );
      return;
    }

    const workspace = routeWorkspaceId
      ? workspaces.find(({ id }) => id === routeWorkspaceId)
      : workspaceName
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
      void router.replace(
        `${workspacePath}${pathname}${search}${globalThis.location.hash}`,
      );
      return;
    }
    if (isLegacyWorkspaceResourceRoute) {
      void router.replace(
        `${workspacePath}${pathname}${search}${globalThis.location.hash}`,
      );
      return;
    }
    if (
      !isWorkspaceSelectionPath(pathname) &&
      !isWorkspaceScopedRoute &&
      !isAssistantRoute &&
      !isStaticProductRoute &&
      (!workspaceName || workspaceName !== workspaceUrlSegment(workspace.name))
    ) {
      void router.replace(
        `${workspacePath}${search}${globalThis.location.hash}`,
      );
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
    search,
    pathname,
    router,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    workspaceName,
    routeWorkspaceId,
    workspaces,
  ]);

  return null;
}
