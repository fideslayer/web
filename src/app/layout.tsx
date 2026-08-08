import { useState } from "react";
import { Anchor, Breadcrumbs } from "@mantine/core";
import { Link, Outlet, useLocation, useMatch, useNavigate } from "react-router-dom";
import placeholderIconUrl from "../assets/logos/fideslayer-placeholder.svg";
import { ResizableAgentSidebar } from "../agent/resizable-agent-sidebar";
import { useTranslation } from "../i18n";
import { CreateMenu } from "../components/CreateMenu/CreateMenu";
import { ProfileMenu } from "../components/ProfileMenu/ProfileMenu";
import { SystemCreateModal, type SystemCreateDraft } from "../components/SettingsPage/SystemCreateModal";
import { AppStateProvider, useAppState } from "./state";
import { APP_PATHS } from "./paths";
import { createNavbarBreadcrumbs } from "./breadcrumbs.mjs";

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
  const location = useLocation();
  const [systemCreateOpen, setSystemCreateOpen] = useState(false);
  const [systemDraft, setSystemDraft] = useState(emptySystemDraft);
  const [systemCreateError, setSystemCreateError] = useState<string | null>(null);

  const systemPathMatch = useMatch("/systems/:systemId");
  const systemNestedMatch = useMatch("/systems/:systemId/*");
  const activeSystemId = systemNestedMatch?.params.systemId ?? systemPathMatch?.params.systemId ?? selectedSystemId;

  const isReleaseReviewPage = Boolean(useMatch(APP_PATHS.releaseReview));
  const isConfidenceSpeedometerPage = Boolean(useMatch(APP_PATHS.confidenceSpeedometer));
  const isSchedulesPage = Boolean(useMatch("/systems/:systemId/schedules"));
  const isAssistantPage = Boolean(useMatch(APP_PATHS.assistant));
  const { t } = useTranslation();
  const navbarBreadcrumbs = createNavbarBreadcrumbs({
    activeSystemId,
    labels: {
      environments: t("ui.env.environments"),
      flows: t("app.layout.systemFlows"),
      runs: t("app.layout.systemRuns"),
      schedules: t("app.layout.systemScheduling"),
      selectSystem: t("app.layout.selectSystem"),
      workspace: t("app.layout.workspace"),
    },
    pathname: location.pathname,
    paths: APP_PATHS,
  });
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
        <Breadcrumbs aria-label={t("app.layout.workspace")} className="navbar-breadcrumbs" separator="›">
          {navbarBreadcrumbs.map((breadcrumb) => (
            breadcrumb.to ? (
              <Anchor component={Link} key={breadcrumb.label} to={breadcrumb.to}>{breadcrumb.label}</Anchor>
            ) : (
              <span aria-current={breadcrumb.current ? "page" : undefined} key={breadcrumb.label}>{breadcrumb.label}</span>
            )
          ))}
        </Breadcrumbs>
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
          newRunPath={APP_PATHS.newRun}
          newReportPath={APP_PATHS.newReport}
          onCreateSystem={openSystemCreate}
        />
        <ProfileMenu />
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
