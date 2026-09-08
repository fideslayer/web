import { useCallback, type ReactNode } from "react";
import { Link, useLocation, useMatch } from "react-router-dom";
import placeholderIconUrl from "../assets/logos/fideslayer-placeholder.svg";
import { ResizableAgentSidebar } from "../agent/resizable-agent-sidebar";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";
import {
  selectAgentNeedsAttention,
  selectAgentRuntimeAvailable,
} from "../features/agent/agent-selectors";
import { selectSystem } from "../features/system-navigation/system-navigation-slice";
import { useTranslation } from "../i18n";
import { NavbarBreadcrumbs } from "./NavbarBreadcrumbs";
import { NavbarControls } from "./NavbarControls";
import { useAppDispatch, useAppSelector } from "./hooks";
import { APP_PATHS } from "./paths";
import { useAppState } from "./state";
import { SystemNavigation } from "./SystemNavigation";
import { systemNavigationPaths } from "./system-navigation-paths";
import { workspaceSystemRouteMatch } from "./system-route-match";

export function AppShell({ children }: { children: ReactNode }) {
  const { decideWorkspaceImport, exportWorkspace, planWorkspaceImport } =
    useAppState();
  const dispatch = useAppDispatch();
  const selectedSystemId = useAppSelector(
    (state) => state.systemNavigation.selectedSystemId,
  );
  const setSelectedSystemId = useCallback(
    (systemId: string | null) => dispatch(selectSystem(systemId)),
    [dispatch],
  );
  const {
    isLoading: workspacesLoading,
    selectedWorkspaceId,
    setSelectedWorkspaceId,
    workspaces,
  } = useWorkspaceContext();
  const location = useLocation();
  const systemPathMatch = useMatch("/systems/:systemId");
  const systemNestedMatch = useMatch("/systems/:systemId/*");
  const workspaceSystemMatch = workspaceSystemRouteMatch(location.pathname);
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
  const systemNavigation = systemNavigationPaths(activeSystemId, workspaceName);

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
      {systemNavigation ? (
        <SystemNavigation
          environmentsLabel={t("ui.system.environments")}
          environmentsPath={systemNavigation.environmentsPath}
          flowsPath={systemNavigation.flowsPath}
          historyLabel={t("ui.system.runHistory")}
          historyPath={systemNavigation.historyPath}
          navigationLabel={t("ui.system.navigation")}
          overviewLabel={t("ui.system.view")}
          overviewPath={systemNavigation.overviewPath}
          reportsLabel={t("ui.system.reportsTitle")}
          reportsPath={systemNavigation.reportsPath}
          runsPath={systemNavigation.runsPath}
          settingsLabel={t("ui.system.configuration")}
          settingsPath={systemNavigation.settingsPath}
          systemFlowsLabel={t("app.layout.systemFlows")}
          systemRunsLabel={t("app.layout.systemRuns")}
        />
      ) : null}
      {!isAssistantPage ? (
        <ResizableAgentSidebar
          hasPrimaryNavigation={systemNavigation !== null}
          onOpenAssistant={() => {
            globalThis.location.assign(APP_PATHS.assistant);
          }}
        >
          <main>{children}</main>
        </ResizableAgentSidebar>
      ) : (
        <main>{children}</main>
      )}
    </div>
  );
}
