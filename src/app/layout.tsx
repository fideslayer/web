import { Link, Outlet, useMatch } from "react-router-dom";
import { RunList } from "../components/RunList";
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
    error,
    flows,
    runs,
    selectRun,
    selectedSystemId,
    setSelectedSystemId,
    showArchivedRuns,
    startRun,
    setShowArchivedRuns,
  } = useAppState();
  const systemPathMatch = useMatch("/systems/:systemId");
  const systemNestedMatch = useMatch("/systems/:systemId/*");
  const activeSystemId = systemNestedMatch?.params.systemId ?? systemPathMatch?.params.systemId ?? selectedSystemId;
  const systemFlows = activeSystemId ? flows.filter((flow) => flow.system_id === activeSystemId) : [];
  const systemFlowIds = new Set(systemFlows.map((flow) => flow.id));
  const systemRuns = activeSystemId ? runs.filter((run) => systemFlowIds.has(run.flow_id)) : [];
  const rootRunMatch = useMatch("/runs/:runId");
  const systemRunMatch = useMatch("/systems/:systemId/runs/:runId");
  const selectedRun = rootRunMatch?.params.runId ?? systemRunMatch?.params.runId ?? null;
  const isNewFlowPage = Boolean(useMatch(APP_PATHS.newFlow));
  const isSettingsPage = Boolean(useMatch(APP_PATHS.settings));
  const isUserSettingsPage = Boolean(useMatch(APP_PATHS.userSettings));
  const isEnvironmentsPage = Boolean(useMatch(APP_PATHS.environments));
  const isReleaseReviewPage = Boolean(useMatch(APP_PATHS.releaseReview));
  const isConfidenceSpeedometerPage = Boolean(useMatch(APP_PATHS.confidenceSpeedometer));
  const isSchedulesPage = Boolean(useMatch("/systems/:systemId/schedules"));
  const { t } = useTranslation();

  return (
    <div className="layout">
      <nav className="top-navbar" aria-label={t("app.layout.profileAria")}>
        <div className="navbar-context">
          <span>{t("app.layout.workspace")}</span>
          {activeSystemId ? <strong>{activeSystemId}</strong> : <strong>{t("app.layout.selectSystem")}</strong>}
        </div>
        <details className="profile-menu">
          <summary className="profile-trigger" aria-label={t("app.layout.profileAria")}>
            <span className="profile-avatar" aria-hidden="true">O</span>
            <span>{t("app.layout.profile")}</span>
          </summary>
          <div className="profile-menu-panel">
            <Link to={APP_PATHS.settings} className={`profile-menu-link ${isSettingsPage ? "active" : ""}`}>
              {t("app.layout.workspaceSettings")}
            </Link>
            <Link to={APP_PATHS.userSettings} className={`profile-menu-link ${isUserSettingsPage ? "active" : ""}`}>
              {t("app.settings.userSettings")}
            </Link>
            <Link to={APP_PATHS.environments} className={`profile-menu-link ${isEnvironmentsPage ? "active" : ""}`}>
              {t("app.layout.systems")}
            </Link>
          </div>
        </details>
      </nav>
      <aside>
        <Link to={APP_PATHS.home} className="brand-link" onClick={() => setSelectedSystemId(null)}>
          {/* Product name is a non-translatable brand identifier. */}
          {/* eslint-disable-next-line i18next/no-literal-string */}
          <h1>FidesLayer</h1>
        </Link>
        <p className="tag">{t("app.layout.tag")}</p>
        {error ? <div className="error">{error}</div> : null}
        {activeSystemId ? (
          <>
            <div className="active-system-pill">
              <span>{t("app.layout.activeSystem")}</span>
              <strong>{activeSystemId}</strong>
            </div>
            <Link to={APP_PATHS.newFlow} className={`new-flow-link ${isNewFlowPage ? "active" : ""}`}>
              {t("app.layout.newFlow")}
            </Link>
            <Link to={APP_PATHS.systemFlows(activeSystemId)} className="settings-link">
              {t("app.layout.systemFlows")}
            </Link>
            <Link to={APP_PATHS.systemRuns(activeSystemId)} className="settings-link">
              {t("app.layout.systemRuns")}
            </Link>
            <Link to={APP_PATHS.systemSchedules(activeSystemId)} className={`settings-link ${isSchedulesPage ? "active" : ""}`}>
              {t("app.layout.systemScheduling")}
            </Link>
          </>
        ) : (
          <div className="system-required-note">
            {t("app.layout.systemRequired")}
          </div>
        )}
        <Link to={APP_PATHS.releaseReview} className={`settings-link ${isReleaseReviewPage ? "active" : ""}`}>
          {t("app.layout.validationReview")}
        </Link>
        {/* eslint-disable-next-line i18next/no-literal-string */}
        <Link to="/assistant" className="settings-link">
          FidesLayer assistant
        </Link>
        <Link to={APP_PATHS.confidenceSpeedometer} className={`settings-link ${isConfidenceSpeedometerPage ? "active" : ""}`}>
          {t("app.layout.confidenceSpeedometer")}
        </Link>
        {activeSystemId ? (
          <RunList
            flows={systemFlows}
            runs={systemRuns}
            showArchived={showArchivedRuns}
            selected={selectedRun}
            onSelect={selectRun}
            onShowArchivedChange={setShowArchivedRuns}
            onStart={(flowId) => {
              void startRun(flowId);
            }}
          />
        ) : null}
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
