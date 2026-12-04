import { Button, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import { pluralKey, setupProgressForms } from "../../../i18n/plurals";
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
import {
  systemNextStepResourceState,
  unavailableSystemNextStepResources,
} from "./system-next-step-resource-state";
import { SystemNextStepResourceState } from "./SystemNextStepResourceState";

type SystemNextStepCardProperties = {
  environmentsPath: string;
  flowsPath: string;
  reportsPath: string;
  runHistoryPath: string;
  runsPath: string;
  systemId: string;
};

export function SystemNextStepCard({
  environmentsPath,
  flowsPath,
  reportsPath,
  runHistoryPath,
  runsPath,
  systemId,
}: SystemNextStepCardProperties) {
  const { locale, t } = useTranslation();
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
  const resourceState = systemNextStepResourceState({
    environments: environmentsQuery,
    flows: flowsQuery,
    reports: reportsQuery,
    runs: runsQuery,
  });
  const unavailableResources = unavailableSystemNextStepResources({
    environments: environmentsQuery,
    flows: flowsQuery,
    reports: reportsQuery,
    runs: runsQuery,
  });

  if (resourceState !== "ready")
    return (
      <SystemNextStepResourceState
        isRetrying={
          environmentsQuery.isFetching ||
          flowsQuery.isFetching ||
          reportsQuery.isFetching ||
          runsQuery.isFetching
        }
        onRetry={() => {
          void Promise.all(
            unavailableResources.map((resource) => {
              if (resource === "environments")
                return environmentsQuery.refetch();
              if (resource === "flows") return flowsQuery.refetch();
              if (resource === "reports") return reportsQuery.refetch();
              return runsQuery.refetch();
            }),
          );
        }}
        state={resourceState}
        unavailableResources={unavailableResources}
      />
    );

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
    runsPath,
  });
  const progress = systemSetupProgress(nextStep);

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.nextStepTitle")}</h3>
        <Text c="var(--fl-color-text-default)" size="sm">
          {t(pluralKey(locale, progress.totalSteps, setupProgressForms), {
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
          runsPath={runsPath}
        />
      </div>
      <Button component={Link} href={nextStepDetails.path}>
        {t(nextStepDetails.actionKey)}
      </Button>
    </div>
  );
}
