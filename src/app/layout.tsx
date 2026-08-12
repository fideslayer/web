import { Link, Outlet, useMatch, useNavigate } from "react-router-dom";
import placeholderIconUrl from "../assets/logos/fideslayer-placeholder.svg";
import { ResizableAgentSidebar } from "../agent/resizable-agent-sidebar";
import { useAgentRuntimeAvailable } from "../agent/agentRuntimeAvailability";
import { useTranslation } from "../i18n";
import { useWorkspaceContext } from "../auth/workspace-context";
import { WorkspaceSwitcher } from "../components/WorkspaceSwitcher/WorkspaceSwitcher";
import { CreateMenu } from "../components/CreateMenu/CreateMenu";
import { ProfileMenu } from "../components/ProfileMenu/ProfileMenu";
import { AppStateProvider, useAppState } from "./state";
import { APP_PATHS } from "./paths";
import { NavbarBreadcrumbs } from "./NavbarBreadcrumbs";
export function AppLayout() {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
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
  const isNewSystemPage = Boolean(useMatch(APP_PATHS.newSystem));
  const activeSystemId = isNewSystemPage
    ? null
    : (systemNestedMatch?.params.systemId ??
      systemPathMatch?.params.systemId ??
      selectedSystemId);

  const isReleaseReviewPage = Boolean(useMatch(APP_PATHS.releaseReview));
  const isConfidenceSpeedometerPage = Boolean(
    useMatch(APP_PATHS.confidenceSpeedometer),
  );
  const isSchedulesPage = Boolean(useMatch("/systems/:systemId/schedules"));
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
              <Link
                to={APP_PATHS.systemSchedules(activeSystemId)}
                className={`settings-link ${isSchedulesPage ? "active" : ""}`}
              >
                {t("app.layout.systemScheduling")}
              </Link>
            </>
          ) : null}
          <Link
            to={APP_PATHS.releaseReview}
            className={`settings-link ${isReleaseReviewPage ? "active" : ""}`}
          >
            {t("app.layout.validationReview")}
          </Link>
          <Link
            to={APP_PATHS.confidenceSpeedometer}
            className={`settings-link ${isConfidenceSpeedometerPage ? "active" : ""}`}
          >
            {t("app.layout.confidenceSpeedometer")}
          </Link>
        </div>
        <WorkspaceSwitcher
          isLoading={workspacesLoading}
          label={t("app.layout.workspace")}
          selectedWorkspaceId={selectedWorkspaceId}
          workspaces={workspaces}
          onSelect={(workspaceId) => {
            setSelectedWorkspaceId(workspaceId);
            setSelectedSystemId(null);
            void navigate(APP_PATHS.home);
          }}
        />
        <CreateMenu
          exportWorkspace={exportWorkspace}
          importWorkspace={importWorkspace}
          newFlowPath={APP_PATHS.newFlow}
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
