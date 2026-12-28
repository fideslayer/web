import { Anchor, Button, Group, Stack, Text } from "@mantine/core";
import Link from "next/link";
import type { SystemReport } from "../../../../apiTypes";
import { useTranslation } from "../../../../i18n";
import { systemReportPath } from "../../../navigation-paths/system-report-navigation";

type FlowCatalogReportRulesProperties = {
  isLoading: boolean;
  isUnavailable: boolean;
  onRetry: () => void;
  reportIds: string[];
  reports: SystemReport[];
  returnTo: string;
  workspaceName: string | undefined;
};

export function FlowCatalogReportRules({
  isLoading,
  isUnavailable,
  onRetry,
  reportIds,
  reports,
  returnTo,
  workspaceName,
}: FlowCatalogReportRulesProperties) {
  const { t } = useTranslation();
  const reportsById = new Map(reports.map((report) => [report.id, report]));
  const selectedReports = reportIds.flatMap((reportId) => {
    const report = reportsById.get(reportId);
    return report ? [report] : [];
  });

  if (reportIds.length === 0)
    return <Text c="dimmed">{t("ui.system.flowReportRulesEmpty")}</Text>;

  if (isLoading)
    return <Text c="dimmed">{t("ui.system.flowReportRulesLoading")}</Text>;

  if (isUnavailable)
    return (
      <Stack align="flex-start" gap={4}>
        <Text c="dimmed">{t("ui.system.flowReportRulesUnavailable")}</Text>
        <Button onClick={onRetry} size="compact-sm" variant="light">
          {t("ui.system.flowReportRulesRetry")}
        </Button>
      </Stack>
    );

  if (selectedReports.length === 0)
    return (
      <Text c="dimmed">{t("ui.system.flowReportRulesSomeUnavailable")}</Text>
    );

  return (
    <Stack gap={4}>
      <Text fw={500} size="sm">
        {t("ui.system.flowReportRules", {
          count: String(selectedReports.length),
        })}
      </Text>
      <Group gap="xs">
        {selectedReports.map((report) => (
          <Anchor
            component={Link}
            key={report.id}
            size="sm"
            href={systemReportPath(workspaceName, report.id, returnTo)}
          >
            {report.name}
          </Anchor>
        ))}
      </Group>
      {selectedReports.length < reportIds.length ? (
        <Text c="dimmed" size="sm">
          {t("ui.system.flowReportRulesSomeUnavailable")}
        </Text>
      ) : null}
    </Stack>
  );
}
