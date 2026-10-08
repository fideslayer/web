import { useCatalogSearchParameters } from "../use-catalog-search-parameters";
import { useState } from "react";
import Link from "next/link";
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
import { useDeleteWorkspaceReportMutation } from "../queries/workspaceReports";
import { useReportsQuery } from "../queries/flowsAndRuns";
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";
import { ReportCatalogSearchControls } from "./ReportCatalogSearchControls";
import { ReportRegistryList } from "./ReportRegistryList";
import {
  filterWorkspaceReports,
  reportCatalogSearchFromSearchParameters,
  serializeReportCatalogSearch,
} from "./reportCatalogSearch";
import { useWorkspaceReportScope } from "./workspace-report-scope";
export function ReportsPage() {
  const { searchParameters, replaceSearchParameters } =
    useCatalogSearchParameters();
  const { workspaceName } = useWorkspaceReportScope();
  const reportsQuery = useReportsQuery();
  const deleteReport = useDeleteWorkspaceReportMutation();
  const reports = reportsQuery.data ?? [];
  const reportsAvailable = reports.length > 0 ? reports : [];
  const filters = reportCatalogSearchFromSearchParameters(searchParameters);
  const filteredReports = filterWorkspaceReports(reportsAvailable, filters);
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
        <Text c="var(--fl-color-text-muted)">
          {t("ui.workspaceReports.description")}
        </Text>
        <Button
          component={Link}
          disabled={!workspaceName}
          href={APP_PATHS.workspaceNewReport(workspaceName)}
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
      {!reportsQuery.isPending && !reportsQuery.isError ? (
        <ReportCatalogSearchControls
          filteredCount={filteredReports.length}
          totalCount={reportsAvailable.length}
          filters={filters}
          onClearFilters={() => replaceSearchParameters({})}
          onFiltersChange={(nextFilters) =>
            replaceSearchParameters(serializeReportCatalogSearch(nextFilters))
          }
        />
      ) : null}
      {!reportsQuery.isPending &&
      !reportsQuery.isError &&
      filteredReports.length > 0 ? (
        <ReportRegistryList
          deleteError={deleteError}
          isDeleting={deleteReport.isPending}
          reportPendingDeletionId={reportPendingDeletion?.id ?? null}
          reports={filteredReports}
          workspaceName={workspaceName}
          onCancelDelete={() => setReportPendingDeletion(null)}
          onConfirmDelete={() => void remove()}
          onRequestDelete={(report) => {
            setDeletedReportName(null);
            setDeleteError(null);
            setReportPendingDeletion({ id: report.id, name: report.name });
          }}
        />
      ) : !reportsQuery.isPending &&
        !reportsQuery.isError &&
        reportsAvailable.length === 0 ? (
        <Paper className="empty" withBorder p="xl">
          <Stack align="flex-start">
            <Text>{t("ui.workspaceReports.empty")}</Text>
            <Button
              component={Link}
              disabled={!workspaceName}
              href={APP_PATHS.workspaceNewReport(workspaceName)}
            >
              {t("ui.workspaceReports.create")}
            </Button>
          </Stack>
        </Paper>
      ) : null}
    </section>
  );
}
