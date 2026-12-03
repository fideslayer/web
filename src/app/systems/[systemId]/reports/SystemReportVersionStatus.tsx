import { Alert, Button, Stack, Text } from "@mantine/core";

import { useReportVersionsQuery } from "../../../queries/workspaceReports";
import { useTranslation } from "../../../../i18n";
import { formatReportVersionTimestamp } from "../../../reports/[reportId]/report-version-history";

import { latestReportVersion } from "./reportVersionStatus";

type SystemReportVersionStatusProps = {
  reportId: string;
};

export function SystemReportVersionStatus({
  reportId,
}: SystemReportVersionStatusProps) {
  const { locale, t } = useTranslation();
  const versionsQuery = useReportVersionsQuery(reportId);

  if (versionsQuery.isPending)
    return (
      <Text c="dimmed" size="sm">
        {t("ui.workspaceReports.versionHistoryLoading")}
      </Text>
    );

  if (versionsQuery.isError)
    return (
      <Alert
        color="red"
        role="alert"
        title={t("ui.workspaceReports.versionHistoryLoadFailed")}
      >
        <Stack align="flex-start" gap="xs">
          <Text size="sm">
            {t("ui.workspaceReports.versionHistoryLoadFailedDescription")}
          </Text>
          <Button
            loading={versionsQuery.isFetching}
            onClick={() => void versionsQuery.refetch()}
            size="compact-sm"
            variant="light"
          >
            {t("ui.workspaceReports.retry")}
          </Button>
        </Stack>
      </Alert>
    );

  const latestVersion = latestReportVersion(versionsQuery.data ?? []);
  if (!latestVersion)
    return (
      <Text c="dimmed" size="sm">
        {t("ui.workspaceReports.versionHistoryEmpty")}
      </Text>
    );

  return (
    <Text c="var(--mantine-color-text)" size="sm">
      {t("ui.workspaceReports.versionNumber", {
        version: String(latestVersion.version),
      })}
      {" · "}
      {t("ui.workspaceReports.versionCreatedAt", {
        createdAt: formatReportVersionTimestamp(
          latestVersion.created_at,
          locale,
        ),
      })}
    </Text>
  );
}
