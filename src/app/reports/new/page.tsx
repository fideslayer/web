import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Group, Paper, Stack, Title } from "@mantine/core";
import { useCreateWorkspaceReportMutation } from "../../queries/workspaceReports";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useWorkspaceReportScope } from "../workspace-report-scope";

export function NewReportPage() {
  const { workspaceId, workspaceName } = useWorkspaceReportScope();
  const createReport = useCreateWorkspaceReportMutation(workspaceId);
  const { t } = useTranslation();
  const [createdReport, setCreatedReport] = useState<{ id: string } | null>(
    null,
  );
  if (createdReport)
    return (
      <section className="report-editor-page">
        <Stack className="page-header" gap="xs">
          <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
          <Title order={2}>{t("ui.workspaceReports.create")}</Title>
        </Stack>
        <Group>
          <Button
            component={Link}
            to={`${APP_PATHS.workspaceNewRun(workspaceName)}?report=${encodeURIComponent(createdReport.id)}`}
          >
            {t("app.layout.createRun")}
          </Button>
          <Button
            component={Link}
            to={APP_PATHS.workspaceReports(workspaceName)}
            variant="subtle"
          >
            {t("ui.workspaceReports.title")}
          </Button>
        </Group>
      </section>
    );
  return (
    <section className="report-editor-page">
      <Stack className="page-header" gap="xs">
        <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
        <Title order={2}>{t("ui.workspaceReports.create")}</Title>
      </Stack>
      <Paper withBorder p="md">
        <WorkspaceReportForm
          onSave={async (report) => {
            const created = await createReport.mutateAsync(report);
            setCreatedReport(created);
          }}
        />
      </Paper>
    </section>
  );
}
