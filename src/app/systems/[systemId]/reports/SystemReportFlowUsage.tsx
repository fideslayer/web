import { Anchor, Button, Group, Stack, Text } from "@mantine/core";
import Link from "next/link";

import type { Flow } from "../../../../apiTypes";
import { useTranslation } from "../../../../i18n";
import { pluralKey, reportFlowUsageForms } from "../../../../i18n/plurals";
import { systemFlowPath } from "../../../flow-navigation";

import { flowsUsingReport } from "./reportFlowUsage";

type SystemReportFlowUsageProperties = {
  flows: Flow[];
  isLoading: boolean;
  isUnavailable: boolean;
  onRetry: () => void;
  reportId: string;
  returnTo: string;
  workspaceName: string | undefined;
};

export function SystemReportFlowUsage({
  flows,
  isLoading,
  isUnavailable,
  onRetry,
  reportId,
  returnTo,
  workspaceName,
}: SystemReportFlowUsageProperties) {
  const { locale, t } = useTranslation();

  if (isLoading)
    return <Text c="dimmed">{t("ui.system.reportFlowUsageLoading")}</Text>;

  if (isUnavailable)
    return (
      <Stack align="flex-start" gap={4}>
        <Text c="dimmed">{t("ui.system.reportFlowUsageUnavailable")}</Text>
        <Button onClick={onRetry} size="compact-sm" variant="light">
          {t("ui.system.reportFlowUsageRetry")}
        </Button>
      </Stack>
    );

  const usingFlows = flowsUsingReport(flows, reportId);

  if (usingFlows.length === 0)
    return <Text c="dimmed">{t("ui.system.reportFlowUsageEmpty")}</Text>;

  return (
    <Stack gap={4}>
      <Text fw={500} size="sm">
        {t(pluralKey(locale, usingFlows.length, reportFlowUsageForms), {
          count: String(usingFlows.length),
        })}
      </Text>
      <Group gap="xs">
        {usingFlows.map((flow) => (
          <Anchor
            component={Link}
            key={flow.id}
            size="sm"
            href={systemFlowPath(workspaceName, flow.id, returnTo)}
          >
            {flow.name}
          </Anchor>
        ))}
      </Group>
    </Stack>
  );
}
