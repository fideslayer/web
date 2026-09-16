import Link from "next/link";
import { useParams } from "next/navigation";
import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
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
import { SystemSpatialDashboard } from "./SystemSpatialDashboard";
import { systemDashboardPaths } from "./system-dashboard-paths";

export function SystemPage() {
  const {
    systemId = "",
    workspaceId,
    workspaceName,
  } = useParams<Record<string, string>>() ?? {};
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemQuery = useSystemQuery(decodedSystemId);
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
          {systemQuery.isPending
            ? t("ui.system.loading")
            : (systemQuery.data?.name ??
              decodedSystemId ??
              t("ui.system.pageEyebrow"))}
        </h2>
        <p className="muted">{t("ui.system.pageDescription")}</p>
      </div>
      {systemQuery.isPending ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.system.loading")}</Text>
        </Group>
      ) : null}
      {systemQuery.isError ? (
        <Alert color="red" role="alert" title={t("ui.system.loadFailed")}>
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.system.loadFailedDescription")}</Text>
            <Button onClick={() => void systemQuery.refetch()} variant="light">
              {t("ui.system.retry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
      {!systemQuery.isPending && !systemQuery.isError ? (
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
          <SystemSpatialDashboard
            nextStep={
              <SystemNextStepCard
                environmentsPath={environmentsPath}
                flowsPath={flowsPath}
                reportsPath={reportsPath}
                runHistoryPath={runHistoryPath}
                runsPath={runsPath}
                systemId={decodedSystemId}
              />
            }

            environment={
              <SystemEnvironmentReadinessCard
                environmentsPath={environmentsPath}
                systemId={decodedSystemId}
              />
            }
            access={
              <SystemAccessReadinessCard
                settingsPath={settingsPath}
                systemId={decodedSystemId}
              />
            }
            flow={
              <SystemFlowReadinessCard
                flowPath={flowPath}
                flowsPath={flowsPath}
                heading={t("ui.systemsOverview.flows")}
                systemId={decodedSystemId}
              />
            }
            report={
              <SystemReportReadinessCard
                systemId={decodedSystemId}
                workspaceId={workspaceId}
                workspaceName={workspaceName}
              />
            }
            run={
              <SystemRunReadinessCard
                runHistoryPath={runHistoryPath}
                runPath={runPath}
                runsPath={runsPath}
                systemId={decodedSystemId}
              />
            }
            history={
              <SystemRunHistoryCard
                systemId={decodedSystemId}
                workspaceId={workspaceId}
                workspaceName={workspaceName}
              />
            }
          />
        </>
      ) : null}
    </section>
  );
}
