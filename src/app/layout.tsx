import { useState } from "react";
import { Menu } from "@mantine/core";
import { LogOut, Settings, UserRound } from "lucide-react";
import { Link, Outlet, useMatch, useNavigate } from "react-router-dom";
import placeholderIconUrl from "../assets/logos/fideslayer-placeholder.svg";
import { ResizableAgentSidebar } from "../agent/resizable-agent-sidebar";
import { useAuthSession } from "../auth/auth-session-context";
import { useTranslation } from "../i18n";
import { SystemCreateModal, type SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { CreateMenu } from "../components/CreateMenu/CreateMenu";
import { AppStateProvider, useAppState } from "./state";
import { APP_PATHS } from "./paths";

const emptySystemDraft: SystemCreateDraft = { systemName: "" };

export function AppLayout() {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
}

function AppShell() {
  const {
    createSystem,
    exportWorkspace,
    importWorkspace,
    selectedSystemId,
    setSelectedSystemId,
  } = useAppState();
  const navigate = useNavigate();
  const [systemCreateOpen, setSystemCreateOpen] = useState(false);
  const [systemDraft, setSystemDraft] = useState(emptySystemDraft);
  const [systemCreateError, setSystemCreateError] = useState<string | null>(null);

  const systemPathMatch = useMatch("/systems/:systemId");
  const systemNestedMatch = useMatch("/systems/:systemId/*");
  const activeSystemId = systemNestedMatch?.params.systemId ?? systemPathMatch?.params.systemId ?? selectedSystemId;

  const isSettingsPage = Boolean(useMatch(APP_PATHS.settings));
  const isUserSettingsPage = Boolean(useMatch(APP_PATHS.userSettings));
  const isReleaseReviewPage = Boolean(useMatch(APP_PATHS.releaseReview));
  const isConfidenceSpeedometerPage = Boolean(useMatch(APP_PATHS.confidenceSpeedometer));
  const isSchedulesPage = Boolean(useMatch("/systems/:systemId/schedules"));
  const isAssistantPage = Boolean(useMatch(APP_PATHS.assistant));
  const { t } = useTranslation();
  const authSession = useAuthSession();
  const openSystemCreate = () => {
    setSystemDraft(emptySystemDraft);
    setSystemCreateError(null);
    setSystemCreateOpen(true);
  };
  const createSystemFromMenu = async () => {
    try {
      const systemId = await createSystem(systemDraft);
      setSystemCreateOpen(false);
      void navigate(APP_PATHS.system(systemId));
    } catch (error) {
      setSystemCreateError(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <div className={`layout ${isAssistantPage ? "layout--assistant" : ""}`}>
      <nav className="top-navbar">
        <Link to={APP_PATHS.home} className="brand-link" onClick={() => { setSelectedSystemId(null); }}>
          <span className="brand-lockup">
            <img src={placeholderIconUrl} alt="" className="brand-icon" aria-hidden="true" />
            {/* Product name is a non-translatable brand identifier. */}
            {/* eslint-disable-next-line i18next/no-literal-string */}
            <span className="brand-name">FidesLayer</span>
          </span>
        </Link>
        <div className="navbar-context">
          <span>{t("app.layout.workspace")}</span>
          {activeSystemId ? <strong>{activeSystemId}</strong> : <strong>{t("app.layout.selectSystem")}</strong>}
        </div>
        <div className="primary-nav">
          {activeSystemId ? (
            <>
              <Link to={APP_PATHS.systemFlows(activeSystemId)} className="settings-link">{t("app.layout.systemFlows")}</Link>
              <Link to={APP_PATHS.systemRuns(activeSystemId)} className="settings-link">{t("app.layout.systemRuns")}</Link>
              <Link to={APP_PATHS.systemSchedules(activeSystemId)} className={`settings-link ${isSchedulesPage ? "active" : ""}`}>{t("app.layout.systemScheduling")}</Link>
            </>
          ) : null}
          <Link to={APP_PATHS.releaseReview} className={`settings-link ${isReleaseReviewPage ? "active" : ""}`}>{t("app.layout.validationReview")}</Link>
          <Link to={APP_PATHS.confidenceSpeedometer} className={`settings-link ${isConfidenceSpeedometerPage ? "active" : ""}`}>{t("app.layout.confidenceSpeedometer")}</Link>
        </div>
        <CreateMenu
          exportWorkspace={exportWorkspace}
          importWorkspace={importWorkspace}
          newFlowPath={APP_PATHS.newFlow}
          onCreateSystem={openSystemCreate}
        />
        <div className="profile-menu">
          <Menu position="bottom-end" shadow="md" width={220}>
          <Menu.Target>
            <button className="profile-trigger" type="button" aria-label={t("app.layout.profileAria")}>
              <span className="profile-avatar" aria-hidden="true">O</span>
              <span>{t("app.layout.profile")}</span>
            </button>
          </Menu.Target>
          <Menu.Dropdown aria-label={t("app.layout.profileAria")}>
            {authSession ? <Menu.Label>{authSession.email}</Menu.Label> : null}
            <Menu.Item component={Link} leftSection={<Settings aria-hidden="true" size={16} />} to={APP_PATHS.settings} className={isSettingsPage ? "active" : undefined}>{t("app.layout.workspaceSettings")}</Menu.Item>
            <Menu.Item component={Link} leftSection={<UserRound aria-hidden="true" size={16} />} to={APP_PATHS.userSettings} className={isUserSettingsPage ? "active" : undefined}>{t("app.settings.userSettings")}</Menu.Item>
            {authSession ? (
              <>
                <Menu.Divider />
                <Menu.Item color="red" leftSection={<LogOut aria-hidden="true" size={16} />} onClick={authSession.onSignOut}>{t("app.auth.signOut")}</Menu.Item>
              </>
            ) : null}
          </Menu.Dropdown>
          </Menu>
        </div>
      </nav>
      {!isAssistantPage ? (
        <ResizableAgentSidebar
          onOpenAssistant={() => { void navigate(APP_PATHS.assistant); }}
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
      {systemCreateOpen ? (
        <SystemCreateModal
          createDraft={systemDraft}
          createError={systemCreateError}
          onClose={() => setSystemCreateOpen(false)}
          onCreate={() => { void createSystemFromMenu(); }}
          onDraftChange={setSystemDraft}
        />
      ) : null}
    </div>
  );
}
