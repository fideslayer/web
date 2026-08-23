import { Link } from "react-router-dom";
import { Button, Group, Paper, Stack, Text, Title } from "@mantine/core";
import {
  useDeleteWorkspaceReportMutation,
  useWorkspaceReportsQuery,
} from "../queries/workspaceReports";
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";
import { DEFAULT_WORKSPACE_ID } from "../../workspaceReports";

export function ReportsPage() {
  const reportsQuery = useWorkspaceReportsQuery(DEFAULT_WORKSPACE_ID);
  const deleteReport = useDeleteWorkspaceReportMutation(DEFAULT_WORKSPACE_ID);
  const reports = reportsQuery.data ?? [];
  const { t } = useTranslation();

  const remove = async (reportId: string) => {
    await deleteReport.mutateAsync(reportId);
  };

  return (
    <section className="reports-page">
      <Stack className="page-header" gap="xs">
        <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
        <Title order={2}>{t("ui.workspaceReports.title")}</Title>
        <Text c="dimmed">{t("ui.workspaceReports.description")}</Text>
        <Button component={Link} to={APP_PATHS.newReport} w="fit-content">
          {t("ui.workspaceReports.create")}
        </Button>
      </Stack>
      {reports.length > 0 ? (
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
                  <Group>
                    <Button
                      component={Link}
                      to={APP_PATHS.report(report.id)}
                      variant="subtle"
                    >
                      {t("ui.workspaceReports.edit")}
                    </Button>
                    <Button
                      onClick={() => {
                        void remove(report.id);
                      }}
                      variant="subtle"
                      color="red"
                    >
                      {t("ui.workspaceReports.delete")}
                    </Button>
                  </Group>
                </Stack>
              </Paper>
            </li>
          ))}
        </ul>
      ) : (
        <Paper className="empty" withBorder p="xl">
          <Stack align="flex-start">
            <Text>{t("ui.workspaceReports.empty")}</Text>
            <Button component={Link} to={APP_PATHS.newReport}>
              {t("ui.workspaceReports.create")}
            </Button>
          </Stack>
        </Paper>
      )}
    </section>
  );
}
