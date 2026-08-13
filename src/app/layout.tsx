import { useEffect } from "react";
import {
  Link,
  Outlet,
  useLocation,
  useMatch,
  useNavigate,
  useParams,
} from "react-router-dom";
import placeholderIconUrl from "../assets/logos/fideslayer-placeholder.svg";
import { ResizableAgentSidebar } from "../agent/resizable-agent-sidebar";
import { useAgentRuntimeAvailable } from "../agent/agentRuntimeAvailability";
import { useTranslation } from "../i18n";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";
import { WorkspaceSwitcher } from "../components/WorkspaceSwitcher/WorkspaceSwitcher";
import { CreateMenu } from "../components/CreateMenu/CreateMenu";
import { ProfileMenu } from "../components/ProfileMenu/ProfileMenu";
import { AppStateProvider, useAppState } from "./state";
import { APP_PATHS } from "./paths";
import { NavbarBreadcrumbs } from "./NavbarBreadcrumbs";
export function AppLayout() {
  return (
    <AppStateProvider>
      <WorkspaceUrlSynchronizer />
      <AppShell />
    </AppStateProvider>
  );
}

function WorkspaceUrlSynchronizer() {
  /* screenshot-policy: nonvisual-query-rewire */
  const { workspaceName } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isWorkspaceScopedRoute = location.pathname.startsWith("/workspaces/");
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
      (!workspaceName ||
        workspaceName !== workspaceUrlSegment(workspace.name))
    ) {
      void navigate(`${workspacePath}${location.search}${location.hash}`, {
        replace: true,
      });
    }
  }, [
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

function AppShell() {
  const {
    exportWorkspace,
    importWorkspace,
    selectedSystemId,
    setSelectedSystemId,
  } = useAppState();
  const {
    isLoading: workspacesLoading,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    workspaces,
  } = useWorkspaceContext();
  const navigate = useNavigate();
  const systemPathMatch = useMatch("/systems/:systemId");
  const systemNestedMatch = useMatch("/systems/:systemId/*");
  const scopedFlowMatch = useMatch(
    "/workspaces/:workspaceId/systems/:systemId/flow/new",
  );
  const isNewSystemPage = Boolean(useMatch(APP_PATHS.newSystem));
  const activeSystemId = isNewSystemPage
    ? null
    : (scopedFlowMatch?.params.systemId ??
      systemNestedMatch?.params.systemId ??
      systemPathMatch?.params.systemId ??
      selectedSystemId);

  const isAssistantPage = Boolean(useMatch(APP_PATHS.assistant));
  const agentRuntimeAvailable = useAgentRuntimeAvailable();
  const isFullWidthLayout = isAssistantPage || !agentRuntimeAvailable;
  const { t } = useTranslation();

  return (
    <div className={`layout ${isFullWidthLayout ? "layout--full-width" : ""}`}>
      <nav className="top-navbar">
        <Link
          to={APP_PATHS.home}
          className="brand-link"
          onClick={() => {
            setSelectedSystemId(null);
          }}
        >
          <span className="brand-lockup">
            <img
              src={placeholderIconUrl}
              alt=""
              className="brand-icon"
              aria-hidden="true"
            />
            {/* Product name is a non-translatable brand identifier. */}
            {/* eslint-disable-next-line i18next/no-literal-string */}
            <span className="brand-name">FidesLayer</span>
          </span>
        </Link>
        <NavbarBreadcrumbs activeSystemId={activeSystemId} />
        <div className="primary-nav">
          {activeSystemId ? (
            <>
              <Link
                to={APP_PATHS.systemFlows(activeSystemId)}
                className="settings-link"
              >
                {t("app.layout.systemFlows")}
              </Link>
              <Link
                to={APP_PATHS.systemRuns(activeSystemId)}
                className="settings-link"
              >
                {t("app.layout.systemRuns")}
              </Link>
            </>
          ) : null}
        </div>
        <WorkspaceSwitcher
          isLoading={workspacesLoading}
          label={t("app.layout.workspace")}
          selectedWorkspaceId={selectedWorkspaceId}
          workspaces={workspaces}
          onSelect={(workspaceId) => {
            const workspace = workspaces.find(({ id }) => id === workspaceId);
            if (!workspace) return;

            setSelectedWorkspaceId(workspaceId);
            setSelectedSystemId(null);
            void navigate(`/${workspaceUrlSegment(workspace.name)}`);
          }}
        />
        <CreateMenu
          exportWorkspace={exportWorkspace}
          importWorkspace={importWorkspace}
          newFlowPath={
            activeSystemId && selectedWorkspaceId
              ? APP_PATHS.newSystemFlow(selectedWorkspaceId, activeSystemId)
              : undefined
          }
          newRunPath={APP_PATHS.newRun}
          newReportPath={APP_PATHS.newReport}
          newSystemPath={APP_PATHS.newSystem}
        />
        <ProfileMenu />
      </nav>
      {!isAssistantPage ? (
        <ResizableAgentSidebar
          onOpenAssistant={() => {
            void navigate(APP_PATHS.assistant);
          }}
        >
          <main>
            <Outlet />
          </main>
        </ResizableAgentSidebar>
      ) : (
        <main>
          <Outlet />
        </main>
      )}
    </div>
  );
}
