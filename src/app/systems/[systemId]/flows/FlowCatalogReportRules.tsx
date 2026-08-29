import { Anchor, Group, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import type { SystemReport } from "../../../../apiTypes";
import { useTranslation } from "../../../../i18n";
import { systemReportPath } from "../../../system-report-navigation";

type FlowCatalogReportRulesProperties = {
  reportIds: string[];
  reports: SystemReport[];
  returnTo: string;
  workspaceName: string | undefined;
};

export function FlowCatalogReportRules({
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

  if (selectedReports.length === 0) {
    return <Text c="dimmed">{t("ui.system.flowReportRulesEmpty")}</Text>;
  }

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
            to={systemReportPath(workspaceName, report.id, returnTo)}
          >
            {report.name}
          </Anchor>
        ))}
      </Group>
    </Stack>
  );
}
