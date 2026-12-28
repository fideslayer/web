import { createdReportPath } from "./created-report-path";
import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Alert,
  Button,
  Group,
  Paper,
  Select,
  Stack,
  Title,
} from "@mantine/core";
import { useCreateWorkspaceReportMutation } from "../../queries/workspaceReports";
import { useSystemsQuery } from "../../queries/workspaceData";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { namedWorkspaceSystemFlowCreationPath } from "../../navigation-paths/flow-navigation";
import { systemReportCreationContext } from "../../navigation-paths/system-report-navigation";
import { useWorkspaceReportScope } from "../workspace-report-scope";

export function NewReportPage({ routeSystemId }: { routeSystemId?: string }) {
  const { workspaceId, workspaceName } = useWorkspaceReportScope();
  const { t } = useTranslation();
  const searchParameters = new URLSearchParams(useSearchParams()?.toString());
  const [createdReport, setCreatedReport] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const creationContext = systemReportCreationContext(
    searchParameters.get("returnTo"),
  );
  const [selectedSystemId, setSelectedSystemId] = useState("");
  const systemId =
    creationContext?.systemId ?? routeSystemId ?? selectedSystemId;
  const systemsQuery = useSystemsQuery();
  const createReport = useCreateWorkspaceReportMutation(systemId);
  const systemFlowPath =
    creationContext &&
    createdReport &&
    workspaceName &&
    creationContext.returnPath.startsWith(
      `/${encodeURIComponent(workspaceName)}/systems/`,
    )
      ? namedWorkspaceSystemFlowCreationPath(
          workspaceName,
          creationContext.systemId,
          createdReport.id,
        )
      : creationContext && workspaceId && createdReport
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
  const reportPath = createdReportPath(
    workspaceId,
    workspaceName,
    creationContext,
    createdReport,
  );

  if (createdReport)
    return (
      <section className="report-editor-page">
        <Stack className="page-header" gap="xs">
          <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
          <Title order={2}>{t("ui.workspaceReports.create")}</Title>
        </Stack>
        <Alert
          color="green"
          role="status"
          title={t("ui.workspaceReports.created")}
        >
          {t("ui.workspaceReports.createdDescription", {
            name: createdReport.name,
          })}
        </Alert>
        <Group>
          <Button component={Link} href={reportPath} variant="default">
            {t("ui.workspaceReports.view")}
          </Button>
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
        {creationContext || routeSystemId ? null : (
          <Stack gap="xs" mb="md">
            <Select
              label={t("ui.workspaceReports.form.system")}
              data={(systemsQuery.data ?? []).map((system) => ({
                value: system.id,
                label: system.name,
              }))}
              onChange={(value) => setSelectedSystemId(value ?? "")}
              placeholder={t("ui.workspaceReports.form.systemPlaceholder")}
              value={selectedSystemId}
            />
          </Stack>
        )}
        {systemId ? (
          <WorkspaceReportForm
            onSave={async (report) => {
              const created = await createReport.mutateAsync(report);
              setCreatedReport(created);
            }}
          />
        ) : null}
      </Paper>
    </section>
  );
}
