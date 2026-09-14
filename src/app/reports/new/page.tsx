import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, Group, Paper, Stack, Title } from "@mantine/core";
import { useCreateWorkspaceReportMutation } from "../../queries/workspaceReports";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { systemReportCreationContext } from "../../system-report-navigation";
import { useWorkspaceReportScope } from "../workspace-report-scope";

export function NewReportPage() {
  const { workspaceId, workspaceName } = useWorkspaceReportScope();
  const createReport = useCreateWorkspaceReportMutation(workspaceId);
  const { t } = useTranslation();
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const [createdReport, setCreatedReport] = useState<{ id: string } | null>(
    null,
  );
  const creationContext = systemReportCreationContext(
    searchParameters.get("returnTo"),
  );
  const systemFlowPath =
    creationContext && workspaceId && createdReport
      ? APP_PATHS.newSystemFlowWithReport(
          workspaceId,
          creationContext.systemId,
          createdReport.id,
        )
      : null;
  const returnPath =
    creationContext?.returnPath ??
    (workspaceName
      ? APP_PATHS.workspaceReports(workspaceName)
      : APP_PATHS.reports);
  const runSetupPath = workspaceId
    ? `/workspaces/${encodeURIComponent(workspaceId)}/runs/new`
    : APP_PATHS.workspaceNewRun(workspaceName);

  if (createdReport)
    return (
      <section className="report-editor-page">
        <Stack className="page-header" gap="xs">
          <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
          <Title order={2}>{t("ui.workspaceReports.create")}</Title>
        </Stack>
        <Group>
          {systemFlowPath ? (
            <Button component={Link} href={systemFlowPath}>
              {t("ui.system.reportsUseInFlow")}
            </Button>
          ) : (
            <Button
              component={Link}
              href={`${runSetupPath}?report=${encodeURIComponent(createdReport.id)}`}
            >
              {t("app.layout.createRun")}
            </Button>
          )}
          <Button component={Link} href={returnPath} variant="subtle">
            {creationContext
              ? t("ui.workspaceReports.backToReports")
              : t("ui.workspaceReports.title")}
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
      {creationContext ? (
        <Button component={Link} href={returnPath} variant="subtle">
          {t("ui.workspaceReports.backToReports")}
        </Button>
      ) : null}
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
