import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import { flowsReadinessForms, pluralKey } from "../../../i18n/plurals";
import { useFlowsQuery } from "../../queries/flowsAndRuns";
import { latestSystemFlow } from "./systemLatestFlow";

type SystemFlowReadinessCardProperties = {
  flowPath: (flowId: string) => string;
  flowsPath: string;
  heading: string;
  systemId: string;
};

export function SystemFlowReadinessCard({
  flowPath,
  flowsPath,
  heading,
  systemId,
}: SystemFlowReadinessCardProperties) {
  const { locale, t } = useTranslation();
  const flowsQuery = useFlowsQuery();
  const flowCount = (flowsQuery.data ?? []).filter(
    (flow) => flow.system_id === systemId,
  ).length;
  const latestFlow = latestSystemFlow(flowsQuery.data ?? [], systemId);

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
          <Stack gap={4}>
            <Text size="sm">
              {flowCount > 0
                ? t(pluralKey(locale, flowCount, flowsReadinessForms), {
                    count: String(flowCount),
                  })
                : t("ui.system.flowsReadinessNone")}
            </Text>
            {latestFlow ? (
              <Link className="use-in-run-link" href={flowPath(latestFlow.id)}>
                {t("ui.system.latestFlow", { name: latestFlow.name })}
              </Link>
            ) : null}
          </Stack>
        ) : null}
      </div>
      <Link className="use-in-run-link" href={flowsPath}>
        {t("ui.system.flowsReview")}
      </Link>
    </div>
  );
}
