import { Button, Group, Loader, Stack, Text } from "@mantine/core";
import Link from "next/link";
import { useTranslation } from "../../../i18n";
import { pluralKey, reportsReadinessForms } from "../../../i18n/plurals";
import { APP_PATHS } from "../../paths";
import { useSystemReportsQuery } from "../../queries/flowsAndRuns";
import {
  systemReportPath,
  workspaceSystemReportPath,
} from "../../system-report-navigation";
import { workspaceIdSystemPath } from "../../workspace-id-system-path";
import { latestSystemReport } from "./systemLatestReport";

type SystemReportReadinessCardProperties = {
  systemId: string;
  workspaceId: string | undefined;
  workspaceName: string | undefined;
};

export function SystemReportReadinessCard({
  systemId,
  workspaceId,
  workspaceName,
}: SystemReportReadinessCardProperties) {
  const { locale, t } = useTranslation();
  const reportsQuery = useSystemReportsQuery(systemId);
  const reportsPath = workspaceId
    ? workspaceIdSystemPath(workspaceId, systemId, "reports")
    : workspaceName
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
                ? t(pluralKey(locale, reportCount, reportsReadinessForms), {
                    count: String(reportCount),
                  })
                : t("ui.system.reportsReadinessNone")}
            </Text>
            {latestReport ? (
              <Link
                className="use-in-run-link"
                // screenshot-policy: nonvisual-navigation-rewire (preserve UUID workspace scope)
                href={
                  workspaceId
                    ? workspaceSystemReportPath(
                        workspaceId,
                        systemId,
                        latestReport.id,
                        reportsPath,
                      )
                    : systemReportPath(
                        workspaceName,
                        latestReport.id,
                        reportsPath,
                      )
                }
              >
                {t("ui.system.latestReport", { name: latestReport.name })}
              </Link>
            ) : null}
          </Stack>
        ) : null}
      </div>
      <Link
        className="use-in-run-link"
        // screenshot-policy: nonvisual-navigation-rewire (preserve UUID workspace scope)
        href={reportsPath}
      >
        {t("ui.system.reportsReview")}
      </Link>
    </div>
  );
}
