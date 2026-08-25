import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Alert,
  Button,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import {
  useDeleteWorkspaceReportMutation,
  useWorkspaceReportsQuery,
} from "../queries/workspaceReports";
import { ReportDeleteConfirmation } from "../../components/WorkspaceReportForm/ReportDeleteConfirmation";
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";
import { DEFAULT_WORKSPACE_ID } from "../../workspaceReports";

export function ReportsPage() {
  const reportsQuery = useWorkspaceReportsQuery(DEFAULT_WORKSPACE_ID);
  const deleteReport = useDeleteWorkspaceReportMutation(DEFAULT_WORKSPACE_ID);
  const reports = reportsQuery.data ?? [];
  const { t } = useTranslation();
  const [reportPendingDeletion, setReportPendingDeletion] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletedReportName, setDeletedReportName] = useState<string | null>(
    null,
  );

  const remove = async () => {
    if (!reportPendingDeletion) return;

    setDeleteError(null);
    try {
      await deleteReport.mutateAsync(reportPendingDeletion.id);
      setDeletedReportName(reportPendingDeletion.name);
      setReportPendingDeletion(null);
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : t("ui.workspaceReports.deleteFailed"),
      );
    }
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
      {deletedReportName ? (
        <Alert aria-live="polite" color="green" role="status">
          {t("ui.workspaceReports.deleteSuccess", { name: deletedReportName })}
        </Alert>
      ) : null}
      {reportsQuery.isPending ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.workspaceReports.loading")}</Text>
        </Group>
      ) : null}
      {reportsQuery.isError ? (
        <Alert
          color="red"
          role="alert"
          title={t("ui.workspaceReports.loadFailed")}
        >
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.workspaceReports.loadFailedDescription")}</Text>
            <Button onClick={() => void reportsQuery.refetch()} variant="light">
              {t("ui.workspaceReports.retry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
      {!reportsQuery.isPending &&
      !reportsQuery.isError &&
      reports.length > 0 ? (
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
                        setDeletedReportName(null);
                        setDeleteError(null);
                        setReportPendingDeletion({
                          id: report.id,
                          name: report.name,
                        });
                      }}
                      variant="subtle"
                      color="red"
                    >
                      {t("ui.workspaceReports.delete")}
                    </Button>
                  </Group>
                </Stack>
              </Paper>
              {reportPendingDeletion?.id === report.id ? (
                <ReportDeleteConfirmation
                  error={deleteError}
                  isPending={deleteReport.isPending}
                  name={report.name}
                  onCancel={() => setReportPendingDeletion(null)}
                  onConfirm={() => void remove()}
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : !reportsQuery.isPending && !reportsQuery.isError ? (
        <Paper className="empty" withBorder p="xl">
          <Stack align="flex-start">
            <Text>{t("ui.workspaceReports.empty")}</Text>
            <Button component={Link} to={APP_PATHS.newReport}>
              {t("ui.workspaceReports.create")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </section>
  );
}
