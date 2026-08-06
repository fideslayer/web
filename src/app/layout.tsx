import { useState } from "react";
import { Link, Outlet, useMatch, useNavigate } from "react-router-dom";
import { Box, FileText, GitBranch, Play } from "lucide-react";
import placeholderIconUrl from "../../assets/logos/fideslayer-placeholder.svg";
import { UserFacingAgent } from "../agent/user-facing-agent";
import { useAuthSession } from "../auth/auth-session-context";
import { useTranslation } from "../i18n";
import { SystemCreateModal, type SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { AppStateProvider, useAppState } from "./state";
import { APP_PATHS } from "./paths";

const emptySystemDraft: SystemCreateDraft = { systemName: "" };

type CreateMenuIconName = "system" | "flow" | "report" | "run";

function CreateMenuIcon({ name }: { name: CreateMenuIconName }) {
  let Icon = Play;
  if (name === "system") Icon = Box;
  if (name === "flow") Icon = GitBranch;
  if (name === "report") Icon = FileText;

  return <Icon aria-hidden="true" className="create-menu-icon" size={16} />;
}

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
    selectedSystemId,
    setSelectedSystemId,
  } = useAppState();
  const navigate = useNavigate();
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [systemCreateOpen, setSystemCreateOpen] = useState(false);
  const [systemDraft, setSystemDraft] = useState(emptySystemDraft);
  const [systemCreateError, setSystemCreateError] = useState<string | null>(null);
  const systemPathMatch = useMatch("/systems/:systemId");
  const systemNestedMatch = useMatch("/systems/:systemId/*");
  const activeSystemId = systemNestedMatch?.params.systemId ?? systemPathMatch?.params.systemId ?? selectedSystemId;

  const isSettingsPage = Boolean(useMatch(APP_PATHS.settings));
  const isUserSettingsPage = Boolean(useMatch(APP_PATHS.userSettings));
  const isEnvironmentsPage = Boolean(useMatch(APP_PATHS.environments));
  const isReleaseReviewPage = Boolean(useMatch(APP_PATHS.releaseReview));
  const isConfidenceSpeedometerPage = Boolean(useMatch(APP_PATHS.confidenceSpeedometer));
  const isSchedulesPage = Boolean(useMatch("/systems/:systemId/schedules"));
  const isAssistantPage = Boolean(useMatch(APP_PATHS.assistant));
  const { t } = useTranslation();
  const authSession = useAuthSession();
  const openSystemCreate = () => {
    setCreateMenuOpen(false);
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
        <details className="create-menu" open={createMenuOpen} onToggle={(event) => setCreateMenuOpen(event.currentTarget.open)}>
          <summary className="create-trigger">{t("app.layout.create")}</summary>
          <div className="create-menu-panel" aria-label={t("app.layout.createMenuAria")}>
            <button type="button" onClick={openSystemCreate}><CreateMenuIcon name="system" />{t("app.layout.createSystem")}</button>
            <Link to={`${APP_PATHS.newFlow}?create=flow`} onClick={() => setCreateMenuOpen(false)}><CreateMenuIcon name="flow" />{t("app.layout.createFlow")}</Link>
            <Link to={`${APP_PATHS.newFlow}?create=report`} onClick={() => setCreateMenuOpen(false)}><CreateMenuIcon name="report" />{t("app.layout.createReport")}</Link>
            <Link to={`${APP_PATHS.newFlow}?create=run`} onClick={() => setCreateMenuOpen(false)}><CreateMenuIcon name="run" />{t("app.layout.createRun")}</Link>
          </div>
        </details>
        <details className="profile-menu">
          <summary className="profile-trigger" aria-label={t("app.layout.profileAria")}>
            <span className="profile-avatar" aria-hidden="true">O</span>
            <span>{t("app.layout.profile")}</span>
          </summary>
          <div className="profile-menu-panel">
            {authSession ? (
              <>
                <div className="profile-menu-email">{authSession.email}</div>
                <button
                  className="profile-menu-signout"
                  type="button"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    authSession.onSignOut();
                  }}
                >
                  {t("app.auth.signOut")}
                </button>
              </>
            ) : null}
            <Link to={APP_PATHS.settings} className={`profile-menu-link ${isSettingsPage ? "active" : ""}`}>{t("app.layout.workspaceSettings")}</Link>
            <Link to={APP_PATHS.userSettings} className={`profile-menu-link ${isUserSettingsPage ? "active" : ""}`}>{t("app.settings.userSettings")}</Link>
            <Link to={APP_PATHS.environments} className={`profile-menu-link ${isEnvironmentsPage ? "active" : ""}`}>{t("app.layout.systems")}</Link>
          </div>
        </details>
      </nav>
      {!isAssistantPage ? (
        <aside className="agent-sidebar">
          <UserFacingAgent />
        </aside>
      ) : null}
      <main>
        <Outlet />
      </main>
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
