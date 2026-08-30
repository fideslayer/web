import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import { useFlowsQuery } from "../../queries/flowsAndRuns";

type SystemFlowReadinessCardProps = {
  flowsPath: string;
  heading: string;
  systemId: string;
};

export function SystemFlowReadinessCard({
  flowsPath,
  heading,
  systemId,
}: SystemFlowReadinessCardProps) {
  const { t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const flowCount = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === systemId,
  ).length;

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{heading}</h3>
        <p className="muted">{t("ui.system.flowsDescription")}</p>
        {flowsQuery.isPending ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text c="dimmed">{t("ui.system.flowsReadinessLoading")}</Text>
          </Group>
        ) : null}
        {flowsQuery.isError ? (
          <Stack align="flex-start" gap="xs">
            <Text c="red" role="alert">
              {t("ui.system.flowsReadinessUnavailable")}
            </Text>
            <Button onClick={() => void flowsQuery.refetch()} variant="light">
              {t("ui.system.flowsRetry")}
            </Button>
          </Stack>
        ) : null}
        {!flowsQuery.isPending && !flowsQuery.isError ? (
          <Text size="sm">
            {flowCount > 0
              ? t("ui.system.flowsReadinessCount", {
                  count: String(flowCount),
                })
              : t("ui.system.flowsReadinessNone")}
          </Text>
        ) : null}
      </div>
      <Link className="use-in-run-link" to={flowsPath}>
        {t("ui.system.flowsReview")}
      </Link>
    </div>
  );
}
