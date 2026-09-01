import { Link, useParams } from "react-router-dom";
import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { APP_PATHS } from "../../paths";
import { useTranslation } from "../../../i18n";
import { useSystemQuery } from "../../queries/workspaceData";
import { SystemAccessReadinessCard } from "./SystemAccessReadinessCard";
import { SystemEnvironmentReadinessCard } from "./SystemEnvironmentReadinessCard";
import { SystemFlowReadinessCard } from "./SystemFlowReadinessCard";
import { SystemNextStepCard } from "./SystemNextStepCard";
import { SystemRunHistoryCard } from "./SystemRunHistoryCard";
import { SystemReportReadinessCard } from "./SystemReportReadinessCard";
import { SystemRunReadinessCard } from "./SystemRunReadinessCard";
import { runSetupPathForSystem } from "../../runs/new/run-setup-system-path";

export function SystemPage() {
  const { systemId = "", workspaceName } = useParams();
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemQuery = useSystemQuery(decodedSystemId);
  const environmentsPath = workspaceName
    ? APP_PATHS.workspaceSystemEnvironments(workspaceName, decodedSystemId)
    : APP_PATHS.systemEnvironments(decodedSystemId);
  const flowsPath = workspaceName
    ? APP_PATHS.workspaceSystemFlows(workspaceName, decodedSystemId)
    : APP_PATHS.systemFlows(decodedSystemId);
  const flowPath = (flowId: string) =>
    workspaceName
      ? APP_PATHS.workspaceFlow(workspaceName, flowId)
      : APP_PATHS.flow(flowId);
  const reportsPath = workspaceName
    ? APP_PATHS.workspaceSystemReports(workspaceName, decodedSystemId)
    : APP_PATHS.systemReports(decodedSystemId);
  const runsPath = workspaceName
    ? APP_PATHS.workspaceSystemRuns(workspaceName, decodedSystemId)
    : APP_PATHS.systemRuns(decodedSystemId);
  const runPath = (runId: string) =>
    workspaceName
      ? APP_PATHS.workspaceSystemRun(workspaceName, decodedSystemId, runId)
      : APP_PATHS.systemRun(decodedSystemId, runId);
  const runHistoryPath = workspaceName
    ? APP_PATHS.workspaceSystemRunHistory(workspaceName, decodedSystemId)
    : APP_PATHS.systemRunHistory(decodedSystemId);
  const runSetupPath = runSetupPathForSystem(workspaceName, decodedSystemId);
  const settingsPath = workspaceName
    ? APP_PATHS.workspaceSystemSettings(workspaceName, decodedSystemId)
    : APP_PATHS.systemSettings(decodedSystemId);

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
              to={settingsPath}
            >
              {t("ui.system.edit")}
            </Link>
          </div>
          <SystemNextStepCard
            environmentsPath={environmentsPath}
            flowsPath={flowsPath}
            reportsPath={reportsPath}
            runHistoryPath={runHistoryPath}
            runSetupPath={runSetupPath}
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
            workspaceName={workspaceName}
          />
        </>
      ) : null}
    </section>
  );
}
