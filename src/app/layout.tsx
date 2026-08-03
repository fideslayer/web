import { Link, Outlet, useMatch } from "react-router-dom";
import { RunList } from "../components/RunList";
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
    showArchivedRuns,
    startRun,
    setShowArchivedRuns,
  } = useAppState();
  const selectedRun = useMatch("/runs/:runId")?.params.runId ?? null;
  const isNewFlowPage = Boolean(useMatch(APP_PATHS.newFlow));
  const isSettingsPage = Boolean(useMatch(APP_PATHS.settings));
  const isUserSettingsPage = Boolean(useMatch(APP_PATHS.userSettings));
  const isEnvironmentsPage = Boolean(useMatch(APP_PATHS.environments));
  const isReleaseReviewPage = Boolean(useMatch(APP_PATHS.releaseReview));
  const isConfidenceSpeedometerPage = Boolean(useMatch(APP_PATHS.confidenceSpeedometer));
  const isSchedulesPage = Boolean(useMatch(APP_PATHS.schedules));

  return (
    <div className="layout">
      <aside>
        <Link to={APP_PATHS.home} className="brand-link">
          <h1>FidesLayer</h1>
        </Link>
        <p className="tag">system owns flows + environments; runs connect them</p>
        {error ? <div className="error">{error}</div> : null}
        <Link to={APP_PATHS.newFlow} className={`new-flow-link ${isNewFlowPage ? "active" : ""}`}>
          + New flow
        </Link>
        <Link to={APP_PATHS.settings} className={`settings-link ${isSettingsPage ? "active" : ""}`}>
          Workspace settings
        </Link>
        <Link to={APP_PATHS.userSettings} className={`settings-link ${isUserSettingsPage ? "active" : ""}`}>
          User settings
        </Link>
        <Link to={APP_PATHS.environments} className={`settings-link ${isEnvironmentsPage ? "active" : ""}`}>
          Systems
        </Link>
        <Link to={APP_PATHS.releaseReview} className={`settings-link ${isReleaseReviewPage ? "active" : ""}`}>
          Release review
        </Link>
        <Link to={APP_PATHS.confidenceSpeedometer} className={`settings-link ${isConfidenceSpeedometerPage ? "active" : ""}`}>
          Confidence speedometer
        </Link>
        <Link to={APP_PATHS.schedules} className={`settings-link ${isSchedulesPage ? "active" : ""}`}>
          Schedules
        </Link>
        <RunList
          flows={flows}
          runs={runs}
          showArchived={showArchivedRuns}
          selected={selectedRun}
          onSelect={selectRun}
          onShowArchivedChange={setShowArchivedRuns}
          onStart={(flowId) => {
            void startRun(flowId);
          }}
        />
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
