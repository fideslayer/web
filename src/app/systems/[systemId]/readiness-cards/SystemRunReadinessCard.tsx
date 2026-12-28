import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../../i18n";
import { runStatusLabel } from "../../../../run-types/runStatus";
import { useFlowsQuery, useRunsQuery } from "../../../queries/flowsAndRuns";
import { latestSystemRun } from "../latest/systemLatestRun";
import { systemRunStatusSummary } from "../run-readiness/systemRunStatusSummary";

type SystemRunReadinessCardProps = {
  runHistoryPath: string;
  runPath: (runId: string) => string;
  runsPath: string;
  systemId: string;
};

export function SystemRunReadinessCard({
  runHistoryPath,
  runPath,
  runsPath,
  systemId,
}: SystemRunReadinessCardProps) {
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const runsQuery = useRunsQuery();
  const flowIds = new Set(
    (flowsQuery.data ?? [])
      .filter((flow) => flow.system_id === systemId)
      .map((flow) => flow.id),
  );
  const runs = runsQuery.data ?? [];
  const runCount = runs.filter((run) => flowIds.has(run.flow_id)).length;
  const latestRun = latestSystemRun(flowsQuery.data ?? [], runs, systemId);
  const statusSummary = systemRunStatusSummary(
    flowsQuery.data ?? [],
    runs,
    systemId,
  );
  const isLoading = flowsQuery.isPending || runsQuery.isPending;
  const isError = flowsQuery.isError || runsQuery.isError;

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.runsTitle")}</h3>
        <p className="muted">{t("ui.system.runsDescription")}</p>
        {isLoading ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text c="dimmed">{t("ui.system.runsReadinessLoading")}</Text>
          </Group>
        ) : null}
        {isError ? (
          <Stack align="flex-start" gap="xs">
            <Text c="red" role="alert">
              {t("ui.system.runsReadinessUnavailable")}
            </Text>
            <Button
              onClick={() => {
                void Promise.all([flowsQuery.refetch(), runsQuery.refetch()]);
              }}
              variant="light"
            >
              {t("ui.system.runsRetry")}
            </Button>
          </Stack>
        ) : null}
        {!isLoading && !isError ? (
          <Stack gap={4}>
            <Text size="sm">
              {runCount > 0
                ? t("ui.system.runsReadinessCount", {
                    count: String(runCount),
                  })
                : t("ui.system.runsReadinessNone")}
            </Text>
            {statusSummary.attentionCount > 0 ? (
              <Stack gap={0}>
                <Text c="red" size="sm">
                  {t("ui.system.runsNeedAttention", {
                    count: String(statusSummary.attentionCount),
                  })}
                </Text>
                <Link
                  className="use-in-run-link"
                  href={`${runHistoryPath}?attention=1`}
                >
                  {t("ui.system.runsReviewAttention")}
                </Link>
              </Stack>
            ) : null}
            {statusSummary.activeCount > 0 ? (
              <Text size="sm">
                {t("ui.system.runsActive", {
                  count: String(statusSummary.activeCount),
                })}
              </Text>
            ) : null}
            {latestRun ? (
              <Link className="use-in-run-link" href={runPath(latestRun.id)}>
                {t("ui.system.latestRun", {
                  status: runStatusLabel[latestRun.status],
                })}
              </Link>
            ) : null}
          </Stack>
        ) : null}
      </div>
      <Link className="use-in-run-link" href={runsPath}>
        {t("ui.system.runsReview")}
      </Link>
    </div>
  );
}
