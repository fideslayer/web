import Link from "next/link";
import { useParams } from "next/navigation";
// .use-in-run-link is defined here; the checklist below is the only
// consumer on this page tree that isn't already under settings-page.css.
import "../../../components/SettingsPage/settings-page.part-3.css";
import { useTranslation } from "../../../i18n";
import { useSystemQuery } from "../../queries/workspaceData";
import { SystemAccessReadinessCard } from "./SystemAccessReadinessCard";
import { SystemEnvironmentReadinessCard } from "./SystemEnvironmentReadinessCard";
import { SystemFlowReadinessCard } from "./SystemFlowReadinessCard";
import { SystemNextStepCard } from "./SystemNextStepCard";
import { SystemRunHistoryCard } from "./SystemRunHistoryCard";
import { SystemReportReadinessCard } from "./SystemReportReadinessCard";
import { SystemRunReadinessCard } from "./SystemRunReadinessCard";
import { systemDashboardPaths } from "./system-dashboard-paths";
import { SystemOverviewResourceState } from "./SystemOverviewResourceState";
import { systemOverviewResourceState } from "./system-overview-resource-state";

export function SystemPage() {
  const {
    systemId = "",
    workspaceId,
    workspaceName,
  } = useParams<Record<string, string>>() ?? {};
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemQuery = useSystemQuery(decodedSystemId);
  const system = systemQuery.data;
  const resourceState = systemOverviewResourceState({
    hasSystem: Boolean(system),
    isError: systemQuery.isError,
    isPending: systemQuery.isPending,
  });
  // screenshot-policy: nonvisual-navigation-rewire (preserve UUID workspace scope)
  const {
    environmentsPath,
    flowPath,
    flowsPath,
    reportsPath,
    runHistoryPath,
    runPath,
    runsPath,
    settingsPath,
  } = systemDashboardPaths({
    systemId: decodedSystemId,
    workspaceId,
    workspaceName,
  });

  return (
    <section className="system-page" aria-labelledby="system-page-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <h2 id="system-page-title">
          {resourceState === "ready"
            ? system?.name
            : t("ui.system.pageEyebrow")}
        </h2>
        <p className="muted">{t("ui.system.pageDescription")}</p>
      </div>
      {resourceState !== "ready" || !system ? (
        <SystemOverviewResourceState
          isRetrying={systemQuery.isFetching}
          onRetry={() => void systemQuery.refetch()}
          state={resourceState === "ready" ? "missing" : resourceState}
        />
      ) : (
        <>
          <div className="settings-card settings-link-card">
            <div>
              <h3>{t("ui.system.configuration")}</h3>
              <p className="muted">{t("ui.system.configurationDescription")}</p>
            </div>
            <Link
              className="use-in-run-link"
              // screenshot-policy: nonvisual-navigation-rewire
              href={settingsPath}
            >
              {t("ui.system.edit")}
            </Link>
          </div>
          <SystemNextStepCard
            environmentsPath={environmentsPath}
            flowsPath={flowsPath}
            reportsPath={reportsPath}
            runHistoryPath={runHistoryPath}
            runsPath={runsPath}
            systemId={decodedSystemId}
          />
          <SystemEnvironmentReadinessCard
            environmentsPath={environmentsPath}
            systemId={decodedSystemId}
          />
          <SystemAccessReadinessCard
            settingsPath={settingsPath}
            systemId={decodedSystemId}
          />
          <SystemFlowReadinessCard
            flowPath={flowPath}
            flowsPath={flowsPath}
            heading={t("ui.systemsOverview.flows")}
            systemId={decodedSystemId}
          />
          <SystemReportReadinessCard
            systemId={decodedSystemId}
            workspaceId={workspaceId}
            workspaceName={workspaceName}
          />
          <SystemRunReadinessCard
            runHistoryPath={runHistoryPath}
            runPath={runPath}
            runsPath={runsPath}
            systemId={decodedSystemId}
          />
          <SystemRunHistoryCard
            systemId={decodedSystemId}
            workspaceId={workspaceId}
            workspaceName={workspaceName}
          />
        </>
      )}
    </section>
  );
}
