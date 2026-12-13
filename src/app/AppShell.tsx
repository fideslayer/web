import { useCallback, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useParams, useRouter } from "next/navigation";
import { ResizableAgentSidebar } from "../agent/resizable-agent-sidebar";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace-url";
import { selectAgentRuntimeAvailable } from "../features/agent/agent-selectors";
import { selectSystem } from "../features/system-navigation/system-navigation-slice";
import { useTranslation } from "../i18n";
import { NavbarBreadcrumbs } from "./NavbarBreadcrumbs";
import { NavbarControls } from "./NavbarControls";
import { useAppDispatch, useAppSelector } from "./hooks";
import { APP_PATHS } from "./paths";
import { useAppState } from "./state";
import { SystemNavigation } from "./SystemNavigation";

// fideslayer/assets is the single source of truth for brand media.
// The header mark comes from app-shell.css; these are the favicons.
const faviconUrl = new URL(
  "../../assets/icons/fideslayer-favicon.svg",
  import.meta.url,
).href;
const faviconIcoUrl = new URL(
  "../../assets/icons/fideslayer-favicon.ico",
  import.meta.url,
).href;
const appleTouchIconUrl = new URL(
  "../../assets/icons/fideslayer-apple-touch-icon-180x180.png",
  import.meta.url,
).href;
import { systemNavigationPaths } from "./system-navigation-paths";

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
  const pathname = usePathname() ?? "/";
  const params = useParams<Record<string, string>>() ?? {};
  const router = useRouter();
  const isNewSystemPage =
    pathname.endsWith("/systems/new") || pathname.endsWith("/systems/new/done");
  const isDynamicDashboard = pathname === APP_PATHS.dynamicDashboard;
  const activeSystemId =
    isNewSystemPage || isDynamicDashboard
      ? null
      : (params.systemId ?? selectedSystemId);
  const selectedWorkspace = workspaces.find(
    ({ id }) => id === selectedWorkspaceId,
  );
  const workspaceName =
    params.workspaceName ??
    (!params.systemId && selectedWorkspace
      ? workspaceUrlSegment(selectedWorkspace.name)
      : null);
  const routeOwnsAgent = pathname === APP_PATHS.assistant || isDynamicDashboard;
  const agentRuntimeAvailable = useAppSelector(selectAgentRuntimeAvailable);
  const isFullWidthLayout = routeOwnsAgent || !agentRuntimeAvailable;
  const { t } = useTranslation();
  const systemNavigation = systemNavigationPaths(
    activeSystemId,
    workspaceName,
    params.workspaceId,
  );

  return (
    <div className={`layout ${isFullWidthLayout ? "layout--full-width" : ""}`}>
      <link rel="icon" href={faviconIcoUrl} sizes="32x32" />
      <link rel="icon" type="image/svg+xml" href={faviconUrl} />
      <link rel="apple-touch-icon" href={appleTouchIconUrl} />
      <nav className="top-navbar">
        <Link
          href={APP_PATHS.home}
          className="brand-link"
          onClick={() => {
            setSelectedSystemId(null);
          }}
        >
          <span className="brand-lockup">
            <span className="brand-icon" aria-hidden="true" />
            {/* Product name is a non-translatable brand identifier. */}
            {/* eslint-disable-next-line i18next/no-literal-string */}
            <span className="brand-name">FidesLayer</span>
          </span>
        </Link>
        {isDynamicDashboard ? (
          <span className="navbar-breadcrumbs" aria-current="page">
            {t("app.layout.dynamicDashboard")}
          </span>
        ) : (
          <NavbarBreadcrumbs activeSystemId={activeSystemId} />
        )}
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
      {!routeOwnsAgent ? (
        <ResizableAgentSidebar
          hasPrimaryNavigation={systemNavigation !== null}
          onOpenAssistant={() => {
            router.push(APP_PATHS.assistant);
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
