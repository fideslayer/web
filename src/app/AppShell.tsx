import { useCallback, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useParams, useRouter } from "next/navigation";
import { ResizableAgentSidebar } from "../agent/sidebar/resizable-agent-sidebar";
import { useWorkspaceContext } from "../auth/workspace-context";
import { workspaceUrlSegment } from "../auth/workspace/workspace-url";
import { selectAgentRuntimeAvailable } from "../features/agent/agent-selectors";
import { selectSystem } from "../features/system-navigation/system-navigation-slice";
import { useTranslation } from "../i18n";
import { AppIconLinks } from "./head/AppIconLinks";
import { AppHeader } from "./AppHeader/AppHeader";
import { useAppDispatch, useAppSelector } from "./hooks";
import { APP_PATHS } from "./paths";
import { useAppState } from "./state";
import { SystemNavigation } from "./system-navigation/SystemNavigation";

import { systemNavigationPaths } from "./system-navigation/system-navigation-paths";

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
      <AppIconLinks />
      <div className="top-navbar">
        <AppHeader activeSystemId={activeSystemId} />
      </div>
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
