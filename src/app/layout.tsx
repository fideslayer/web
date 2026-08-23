import { Link, Outlet, useMatch, useNavigate } from "react-router-dom";
import placeholderIconUrl from "../assets/logos/fideslayer-placeholder.svg";
import { ResizableAgentSidebar } from "../agent/resizable-agent-sidebar";
import { useAppSelector } from "./hooks";
import {
  selectAgentNeedsAttention,
  selectAgentRuntimeAvailable,
} from "../features/agent/agent-selectors";
import { useTranslation } from "../i18n";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";

import { AppStateProvider, useAppState } from "./state";
import { APP_PATHS } from "./paths";
import { NavbarBreadcrumbs } from "./NavbarBreadcrumbs";
import { NavbarControls } from "./NavbarControls";
import { WorkspaceUrlSynchronizer } from "./WorkspaceUrlSynchronizer";
export function AppLayout() {
  return (
    <AppStateProvider>
      <WorkspaceUrlSynchronizer />
      <AppShell />
    </AppStateProvider>
  );
}

function AppShell() {
  const {
    decideWorkspaceImport,
    exportWorkspace,
    planWorkspaceImport,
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
  const workspaceSystemMatch = useMatch(
    "/workspace/:workspaceName/systems/:systemId/*",
  );
  const scopedFlowMatch = useMatch(
    "/workspaces/:workspaceId/systems/:systemId/flow/new",
  );
  const isNewSystemPage = Boolean(useMatch("/:workspaceName/systems/new"));
  const activeSystemId = isNewSystemPage
    ? null
    : (workspaceSystemMatch?.params.systemId ??
      scopedFlowMatch?.params.systemId ??
      systemNestedMatch?.params.systemId ??
      systemPathMatch?.params.systemId ??
      selectedSystemId);
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const workspaceName =
    workspaceSystemMatch?.params.workspaceName ??
    (selectedWorkspace ? workspaceUrlSegment(selectedWorkspace.name) : null);

  const isAssistantPage = Boolean(useMatch(APP_PATHS.assistant));
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const tokenError = useAppSelector(selectAgentNeedsAttention);
  const isFullWidthLayout =
    isAssistantPage || (!agentRuntimeAvailable && !tokenError);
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
                to={
                  workspaceName
                    ? APP_PATHS.workspaceSystemFlows(
                        workspaceName,
                        activeSystemId,
                      )
                    : APP_PATHS.systemFlows(activeSystemId)
                }
                className="settings-link"
              >
                {t("app.layout.systemFlows")}
              </Link>
              <Link
                to={
                  workspaceName
                    ? APP_PATHS.workspaceSystemRuns(
                        workspaceName,
                        activeSystemId,
                      )
                    : APP_PATHS.systemRuns(activeSystemId)
                }
                className="settings-link"
              >
                {t("app.layout.systemRuns")}
              </Link>
            </>
          ) : null}
        </div>
        <NavbarControls
          activeSystemId={activeSystemId}
          decideWorkspaceImport={decideWorkspaceImport}
          exportWorkspace={exportWorkspace}
          planWorkspaceImport={planWorkspaceImport}
          isLoading={workspacesLoading}
          selectedWorkspaceId={selectedWorkspaceId}
          setSelectedSystemId={setSelectedSystemId}
          setSelectedWorkspaceId={setSelectedWorkspaceId}
          workspaces={workspaces}
        />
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
