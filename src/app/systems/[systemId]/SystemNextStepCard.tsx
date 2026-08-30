import { Button, Group, Loader, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import { useEnvironmentPromptsQuery } from "../../queries/systems";
import { useFlowsQuery, useRunsQuery } from "../../queries/flowsAndRuns";
import { systemNextStep, type SystemNextStep } from "./systemNextStep";

type NextStepDetails = {
  action: string;
  description: string;
  path: string;
};

function detailsForNextStep(
  nextStep: SystemNextStep,
  paths: Pick<
    SystemNextStepCardProperties,
    "environmentsPath" | "flowsPath" | "runHistoryPath" | "runsPath"
  >,
  translate: ReturnType<typeof useTranslation>["t"],
): NextStepDetails {
  switch (nextStep) {
    case "environment":
      return {
        action: translate("ui.system.environmentsReview"),
        description: translate("ui.system.nextStepEnvironmentDescription"),
        path: paths.environmentsPath,
      };
    case "flow":
      return {
        action: translate("ui.system.flowsReview"),
        description: translate("ui.system.nextStepFlowDescription"),
        path: paths.flowsPath,
      };
    case "run":
      return {
        action: translate("ui.system.runsReview"),
        description: translate("ui.system.nextStepRunDescription"),
        path: paths.runsPath,
      };
    case "run-history":
      return {
        action: translate("ui.system.runHistory"),
        description: translate("ui.system.nextStepRunHistoryDescription"),
        path: paths.runHistoryPath,
      };
  }
}

type SystemNextStepCardProperties = {
  environmentsPath: string;
  flowsPath: string;
  runHistoryPath: string;
  runsPath: string;
  systemId: string;
};

export function SystemNextStepCard({
  environmentsPath,
  flowsPath,
  runHistoryPath,
  runsPath,
  systemId,
}: SystemNextStepCardProperties) {
  const { t } = useTranslation();
  const environmentsQuery = useEnvironmentPromptsQuery();
  const flowsQuery = useFlowsQuery();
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
    environmentsQuery.isPending || flowsQuery.isPending || runsQuery.isPending;
  const isUnavailable =
    environmentsQuery.isError || flowsQuery.isError || runsQuery.isError;

  if (isUnavailable) return null;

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
    runCount,
  });
  const nextStepDetails = detailsForNextStep(
    nextStep,
    {
      environmentsPath,
      flowsPath,
      runHistoryPath,
      runsPath,
    },
    t,
  );

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.nextStepTitle")}</h3>
        <p className="muted">{nextStepDetails.description}</p>
      </div>
      <Button component={Link} to={nextStepDetails.path}>
        {nextStepDetails.action}
      </Button>
    </div>
  );
}
