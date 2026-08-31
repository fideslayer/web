import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import { Link } from "react-router-dom";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useSystemReportsQuery } from "../../queries/flowsAndRuns";
import { systemReportPath } from "../../system-report-navigation";
import { latestSystemReport } from "./systemLatestReport";

type SystemReportReadinessCardProperties = {
  systemId: string;
  workspaceName: string | undefined;
};

export function SystemReportReadinessCard({
  systemId,
  workspaceName,
}: SystemReportReadinessCardProperties) {
  const { t } = useTranslation();
  const reportsQuery = useSystemReportsQuery(systemId);
  const reportsPath = workspaceName
    ? APP_PATHS.workspaceSystemReports(workspaceName, systemId)
    : APP_PATHS.systemReports(systemId);
  const reportCount = reportsQuery.data?.length ?? 0;
  const latestReport = latestSystemReport(reportsQuery.data ?? []);

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.reportsTitle")}</h3>
        <p className="muted">{t("ui.system.reportsDescription")}</p>
        {reportsQuery.isPending ? (
          <Group aria-live="polite" gap="xs">
            <Loader size="sm" />
            <Text c="dimmed">{t("ui.system.reportsReadinessLoading")}</Text>
          </Group>
        ) : null}
        {reportsQuery.isError ? (
          <Stack align="flex-start" gap="xs">
            <Text c="red" role="alert">
              {t("ui.system.reportsReadinessUnavailable")}
            </Text>
            <Button onClick={() => void reportsQuery.refetch()} variant="light">
              {t("ui.system.reportsRetry")}
            </Button>
          </Stack>
        ) : null}
        {!reportsQuery.isPending && !reportsQuery.isError ? (
          <Stack gap={4}>
            <Text size="sm">
              {reportCount > 0
                ? t("ui.system.reportsReadinessCount", {
                    count: String(reportCount),
                  })
                : t("ui.system.reportsReadinessNone")}
            </Text>
            {latestReport ? (
              <Link
                className="use-in-run-link"
                to={systemReportPath(
                  workspaceName,
                  latestReport.id,
                  reportsPath,
                )}
              >
                {t("ui.system.latestReport", { name: latestReport.name })}
              </Link>
            ) : null}
          </Stack>
        ) : null}
      </div>
      <Link className="use-in-run-link" to={reportsPath}>
        {t("ui.system.reportsReview")}
      </Link>
    </div>
  );
}
