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
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";
import { ReportRegistryList } from "./ReportRegistryList";
import { useWorkspaceReportScope } from "./workspace-report-scope";

export function ReportsPage() {
  const { workspaceId, workspaceName } = useWorkspaceReportScope();
  const reportsQuery = useWorkspaceReportsQuery(workspaceId);
  const deleteReport = useDeleteWorkspaceReportMutation(workspaceId);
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
        <Text c="var(--muted)">{t("ui.workspaceReports.description")}</Text>
        <Button
          component={Link}
          disabled={!workspaceName}
          to={APP_PATHS.workspaceNewReport(workspaceName)}
          w="fit-content"
        >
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
        <ReportRegistryList
          deleteError={deleteError}
          isDeleting={deleteReport.isPending}
          reportPendingDeletionId={reportPendingDeletion?.id ?? null}
          reports={reports}
          workspaceName={workspaceName}
          onCancelDelete={() => setReportPendingDeletion(null)}
          onConfirmDelete={() => void remove()}
          onRequestDelete={(report) => {
            setDeletedReportName(null);
            setDeleteError(null);
            setReportPendingDeletion({ id: report.id, name: report.name });
          }}
        />
      ) : !reportsQuery.isPending && !reportsQuery.isError ? (
        <Paper className="empty" withBorder p="xl">
          <Stack align="flex-start">
            <Text>{t("ui.workspaceReports.empty")}</Text>
            <Button
              component={Link}
              disabled={!workspaceName}
              to={APP_PATHS.workspaceNewReport(workspaceName)}
            >
              {t("ui.workspaceReports.create")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </section>
  );
}
