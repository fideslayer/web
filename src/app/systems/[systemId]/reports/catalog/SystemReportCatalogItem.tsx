import { Button, Group, Paper, Stack, Text } from "@mantine/core";
import Link from "next/link";

import type { Flow, SystemReport } from "../../../../../apiTypes";
import { useTranslation } from "../../../../../i18n";

import { SystemReportEditLink } from "../SystemReportEditLink";
import { SystemReportFlowUsage } from "../flow-usage/SystemReportFlowUsage";
import { SystemReportVersionStatus } from "../SystemReportVersionStatus";

type SystemReportCatalogItemProperties = {
  flows: Flow[];
  isFlowUsageLoading: boolean;
  isFlowUsageUnavailable: boolean;
  newFlowPath: (reportId: string) => string | null;
  onRetryFlowUsage: () => void;
  report: SystemReport;
  returnTo: string;
  systemId: string;
  workspaceId: string | null;
  workspaceName: string | undefined;
};

export function SystemReportCatalogItem({
  flows,
  isFlowUsageLoading,
  isFlowUsageUnavailable,
  newFlowPath,
  onRetryFlowUsage,
  report,
  returnTo,
  systemId,
  workspaceId,
  workspaceName,
}: SystemReportCatalogItemProperties) {
  const { t } = useTranslation();
  const flowPath = newFlowPath(report.id);

  return (
    <li>
      <Paper withBorder p="md">
        <Stack gap="xs">
          <Text fw={600}>{report.name}</Text>
          <Text>
            {report.description || t("ui.workspaceReports.noDescription")}
          </Text>
          <SystemReportVersionStatus reportId={report.id} />
          <SystemReportFlowUsage
            flows={flows}
            isLoading={isFlowUsageLoading}
            isUnavailable={isFlowUsageUnavailable}
            onRetry={onRetryFlowUsage}
            reportId={report.id}
            returnTo={returnTo}
            workspaceName={workspaceName}
          />
          <Group gap="xs">
            <SystemReportEditLink
              label={t("ui.workspaceReports.edit")}
              reportId={report.id}
              returnTo={returnTo}
              systemId={systemId}
              workspaceId={workspaceId}
              workspaceName={workspaceName}
            />
            {flowPath ? (
              <Button component={Link} size="compact-sm" href={flowPath}>
                {t("ui.system.reportsUseInFlow")}
              </Button>
            ) : null}
          </Group>
        </Stack>
      </Paper>
    </li>
  );
}
