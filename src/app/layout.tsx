import { Link, Outlet, useMatch } from "react-router-dom";
import { UserFacingAgent } from "../agent/user-facing-agent";
import { useAuthSession } from "../auth/auth-session-context";
import { useTranslation } from "../i18n";
import { AppStateProvider, useAppState } from "./state";
import { APP_PATHS } from "./paths";

export function AppLayout() {
  return (
    <AppStateProvider>
      <AppShell />
    </AppStateProvider>
  );
}

function AppShell() {
  const {
    selectedSystemId,
    setSelectedSystemId,
  } = useAppState();
  const systemPathMatch = useMatch("/systems/:systemId");
  const systemNestedMatch = useMatch("/systems/:systemId/*");
  const activeSystemId = systemNestedMatch?.params.systemId ?? systemPathMatch?.params.systemId ?? selectedSystemId;
  const isNewFlowPage = Boolean(useMatch(APP_PATHS.newFlow));
  const isSettingsPage = Boolean(useMatch(APP_PATHS.settings));
  const isUserSettingsPage = Boolean(useMatch(APP_PATHS.userSettings));
  const isEnvironmentsPage = Boolean(useMatch(APP_PATHS.environments));
  const isReleaseReviewPage = Boolean(useMatch(APP_PATHS.releaseReview));
  const isConfidenceSpeedometerPage = Boolean(useMatch(APP_PATHS.confidenceSpeedometer));
  const isSchedulesPage = Boolean(useMatch("/systems/:systemId/schedules"));
  const isAssistantPage = Boolean(useMatch(APP_PATHS.assistant));
  const { t } = useTranslation();
  const authSession = useAuthSession();

  return (
    <div className={`layout ${isAssistantPage ? "layout--assistant" : ""}`}>
      <nav className="top-navbar">
        <Link to={APP_PATHS.home} className="brand-link" onClick={() => { setSelectedSystemId(null); }}>
          {/* Product name is a non-translatable brand identifier. */}
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <span className="brand-name">FidesLayer</span>
        </Link>
        <div className="navbar-context">
          <span>{t("app.layout.workspace")}</span>
          {activeSystemId ? <strong>{activeSystemId}</strong> : <strong>{t("app.layout.selectSystem")}</strong>}
        </div>
        <div className="primary-nav">
          {activeSystemId ? (
            <>
              <Link to={APP_PATHS.newFlow} className={`settings-link ${isNewFlowPage ? "active" : ""}`}>{t("app.layout.newFlow")}</Link>
              <Link to={APP_PATHS.systemFlows(activeSystemId)} className="settings-link">{t("app.layout.systemFlows")}</Link>
              <Link to={APP_PATHS.systemRuns(activeSystemId)} className="settings-link">{t("app.layout.systemRuns")}</Link>
              <Link to={APP_PATHS.systemSchedules(activeSystemId)} className={`settings-link ${isSchedulesPage ? "active" : ""}`}>{t("app.layout.systemScheduling")}</Link>
            </>
          ) : null}
          <Link to={APP_PATHS.releaseReview} className={`settings-link ${isReleaseReviewPage ? "active" : ""}`}>{t("app.layout.validationReview")}</Link>
          <Link to={APP_PATHS.confidenceSpeedometer} className={`settings-link ${isConfidenceSpeedometerPage ? "active" : ""}`}>{t("app.layout.confidenceSpeedometer")}</Link>
        </div>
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
    </div>
  );
}
