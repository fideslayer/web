import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import { useFlowsQuery, useRunsQuery } from "../../queries/flowsAndRuns";

type SystemRunReadinessCardProps = {
  runsPath: string;
  systemId: string;
};

export function SystemRunReadinessCard({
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
  const runCount = (runsQuery.data ?? []).filter((run) =>
    flowIds.has(run.flow_id),
  ).length;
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
          <Text size="sm">
            {runCount > 0
              ? t("ui.system.runsReadinessCount", {
                  count: String(runCount),
                })
              : t("ui.system.runsReadinessNone")}
          </Text>
        ) : null}
      </div>
      <Link className="use-in-run-link" to={runsPath}>
        {t("ui.system.runsReview")}
      </Link>
    </div>
  );
}
