import { Paper, Stack, Text, Title } from "@mantine/core";
import { useParams } from "react-router-dom";
import { useTranslation } from "../../../../i18n";
import { useReportsQuery } from "../../../queries/flowsAndRuns";

export function SystemReportsPage() {
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(useParams().systemId ?? "");
  const reportsQuery = useReportsQuery();
  const reports = (reportsQuery.data ?? []).filter(
    (report) => report.system_id === decodedSystemId,
  );

  return (
    <section className="reports-page" aria-labelledby="system-reports-title">
      <Stack className="page-header" gap="xs">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <Title id="system-reports-title" order={2}>
          {t("ui.workspaceReports.title")}
        </Title>
        <Text c="dimmed">{t("ui.workspaceReports.description")}</Text>
      </Stack>
      {reportsQuery.isLoading ? (
        <Text c="dimmed">{t("ui.system.reportsLoading")}</Text>
      ) : null}
      {reports.length ? (
        <ul className="report-registry-list">
          {reports.map((report) => (
            <li key={report.id}>
              <Paper withBorder p="md">
                <Stack gap="xs">
                  <Text fw={600}>{report.name}</Text>
                  <Text c="dimmed">
                    {report.description ||
                      t("ui.workspaceReports.noDescription")}
                  </Text>
                </Stack>
              </Paper>
            </li>
          ))}
        </ul>
      ) : reportsQuery.isLoading ? null : (
        <Paper className="empty" withBorder p="xl">
          <Text>{t("ui.workspaceReports.empty")}</Text>
        </Paper>
      )}
    </section>
  );
}
