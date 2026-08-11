import { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Group, Paper, Stack, Title } from "@mantine/core";
import { useCreateWorkspaceReportMutation } from "../../queries/workspaceReports";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { DEFAULT_WORKSPACE_ID } from "../../../workspaceReports";

export function NewReportPage() {
  const createReport = useCreateWorkspaceReportMutation(DEFAULT_WORKSPACE_ID);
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
            to={`${APP_PATHS.newRun}?report=${encodeURIComponent(createdReport.id)}`}
          >
            {t("app.layout.createRun")}
          </Button>
          <Button component={Link} to={APP_PATHS.reports} variant="subtle">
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
