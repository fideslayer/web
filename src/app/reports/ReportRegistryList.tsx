import { Button, Group, Paper, Stack, Text } from "@mantine/core";
import Link from "next/link";
import type { WorkspaceReport } from "../../apiTypes";
import { ReportDeleteConfirmation } from "../../components/WorkspaceReportForm/ReportDeleteConfirmation";
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";

type ReportRegistryListProps = {
  deleteError: string | null;
  isDeleting: boolean;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  onRequestDelete: (report: WorkspaceReport) => void;
  reports: WorkspaceReport[];
  reportPendingDeletionId: string | null;
  workspaceName: string;
};

export function ReportRegistryList({
  deleteError,
  isDeleting,
  onCancelDelete,
  onConfirmDelete,
  onRequestDelete,
  reports,
  reportPendingDeletionId,
  workspaceName,
}: ReportRegistryListProps) {
  const { t } = useTranslation();

  return (
    <ul className="report-registry-list">
      {reports.map((report) => (
        <li key={report.id}>
          <Paper withBorder p="md">
            <Stack gap="xs">
              <Text fw={600}>{report.name}</Text>
              <Text c="var(--fl-color-text-muted)">
                {report.description || t("ui.workspaceReports.noDescription")}
              </Text>
              <Group>
                <Button
                  component={Link}
                  href={APP_PATHS.workspaceReport(workspaceName, report.id)}
                  variant="subtle"
                >
                  {t("ui.workspaceReports.edit")}
                </Button>
                <Button
                  onClick={() => onRequestDelete(report)}
                  style={{ color: "var(--fl-color-status-danger-text)" }}
                  variant="subtle"
                >
                  {t("ui.workspaceReports.delete")}
                </Button>
              </Group>
            </Stack>
          </Paper>
          {reportPendingDeletionId === report.id ? (
            <ReportDeleteConfirmation
              error={deleteError}
              isPending={isDeleting}
              name={report.name}
              onCancel={onCancelDelete}
              onConfirm={onConfirmDelete}
            />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
