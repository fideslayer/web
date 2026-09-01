import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import { useEnvironmentPromptsQuery } from "../../queries/systems";
import {
  useFlowsQuery,
  useRunsQuery,
  useSystemReportsQuery,
} from "../../queries/flowsAndRuns";
import { systemNextStepDetails } from "./systemNextStepDetails";
import { systemNextStep } from "./systemNextStep";
import { systemSetupProgress } from "./systemSetupProgress";
import { SystemSetupChecklistView } from "./SystemSetupChecklistView";

type SystemNextStepCardProperties = {
  environmentsPath: string;
  flowsPath: string;
  reportsPath: string;
  runHistoryPath: string;
  runSetupPath: string;
  runsPath: string;
  systemId: string;
};

export function SystemNextStepCard({
  environmentsPath,
  flowsPath,
  reportsPath,
  runHistoryPath,
  runSetupPath,
  runsPath,
  systemId,
}: SystemNextStepCardProperties) {
  const { t } = useTranslation();
  const environmentsQuery = useEnvironmentPromptsQuery();
  const flowsQuery = useFlowsQuery();
  const reportsQuery = useSystemReportsQuery(systemId);
  const runsQuery = useRunsQuery();
  const environmentCount = (environmentsQuery.data ?? []).filter(
    (environment) =>
      environment.systemId === systemId &&
      environment.name.trim() &&
      environment.prompt.trim(),
  ).length;
  const systemFlows = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === systemId,
  );
  const flowIds = new Set(systemFlows.map((flow) => flow.id));
  const runCount = (runsQuery.data ?? []).filter((run) =>
    flowIds.has(run.flow_id),
  ).length;
  const isLoading =
    environmentsQuery.isPending ||
    flowsQuery.isPending ||
    reportsQuery.isPending ||
    runsQuery.isPending;
  const isUnavailable =
    environmentsQuery.isError ||
    flowsQuery.isError ||
    reportsQuery.isError ||
    runsQuery.isError;

  if (isUnavailable) {
    return (
      <div className="settings-card">
        <h3>{t("ui.system.nextStepTitle")}</h3>
        <Alert
          color="red"
          role="alert"
          title={t("ui.system.nextStepUnavailable")}
        >
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.system.nextStepUnavailableDescription")}</Text>
            <Button
              loading={
                environmentsQuery.isFetching ||
                flowsQuery.isFetching ||
                reportsQuery.isFetching ||
                runsQuery.isFetching
              }
              onClick={() => {
                void Promise.all([
                  environmentsQuery.refetch(),
                  flowsQuery.refetch(),
                  reportsQuery.refetch(),
                  runsQuery.refetch(),
                ]);
              }}
              variant="light"
            >
              {t("ui.system.retry")}
            </Button>
          </Stack>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="settings-card">
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="var(--text)">{t("ui.system.nextStepLoading")}</Text>
        </Group>
      </div>
    );
  }

  const nextStep = systemNextStep({
    environmentCount,
    flowCount: systemFlows.length,
    reportCount: reportsQuery.data?.length ?? 0,
    runCount,
  });
  const nextStepDetails = systemNextStepDetails(nextStep, {
    environmentsPath,
    flowsPath,
    reportsPath,
    runHistoryPath,
    runSetupPath,
    runsPath,
  });
  const progress = systemSetupProgress(nextStep);

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.nextStepTitle")}</h3>
        <Text c="var(--text)" size="sm">
          {t("ui.system.setupProgress", {
            completed: String(progress.completedSteps),
            total: String(progress.totalSteps),
          })}
        </Text>
        <p className="muted">{t(nextStepDetails.descriptionKey)}</p>
        <SystemSetupChecklistView
          environmentsPath={environmentsPath}
          flowsPath={flowsPath}
          nextStep={nextStep}
          reportsPath={reportsPath}
          runHistoryPath={runHistoryPath}
          runSetupPath={runSetupPath}
          runsPath={runsPath}
        />
      </div>
      <Button component={Link} to={nextStepDetails.path}>
        {t(nextStepDetails.actionKey)}
      </Button>
    </div>
  );
}
