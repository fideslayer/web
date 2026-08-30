import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Alert, Button, Group, Loader, Stack, Text } from "@mantine/core";
import { RunSetupPage } from "../../../components/RunSetupPage";
import { useFlowsQuery } from "../../queries/flowsAndRuns";
import { useWorkspaceReportsQuery } from "../../queries/workspaceReports";
import { useTranslation } from "../../../i18n";
import { useWorkspaceReportScope } from "../../reports/workspace-report-scope";
import { runCreationHandoffPath } from "./run-creation-handoff";
import { runSetupSelectionFromSearchParameters } from "./runSetupSelection";

export function NewRunPage() {
  const flowsQuery = useFlowsQuery();
  const { workspaceId } = useWorkspaceReportScope();
  const reportsQuery = useWorkspaceReportsQuery(workspaceId);
  const flows = flowsQuery.data ?? [];
  const reports = reportsQuery.data ?? [];
  const isLoading = flowsQuery.isPending || reportsQuery.isPending;
  const isError = flowsQuery.isError || reportsQuery.isError;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { workspaceName } = useParams();
  const [searchParameters] = useSearchParams();
  const selection = runSetupSelectionFromSearchParameters(
    searchParameters,
    flows,
    reports,
  );

  return (
    <section className="new-run-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.newRun.eyebrow")}</p>
        <h2>{t("ui.newRun.title")}</h2>
        <p className="muted">{t("ui.newRun.description")}</p>
      </div>
      {isLoading ? (
        <Group aria-live="polite" gap="xs">
          <Loader size="sm" />
          <Text c="dimmed">{t("ui.newRun.loading")}</Text>
        </Group>
      ) : null}
      {isError ? (
        <Alert color="red" role="alert" title={t("ui.newRun.loadFailed")}>
          <Stack align="flex-start" gap="xs">
            <Text>{t("ui.newRun.loadFailedDescription")}</Text>
            <Button
              loading={flowsQuery.isFetching || reportsQuery.isFetching}
              onClick={() => {
                void Promise.all([
                  flowsQuery.refetch(),
                  reportsQuery.refetch(),
                ]);
              }}
              variant="light"
            >
              {t("ui.newRun.retry")}
            </Button>
          </Stack>
        </Alert>
      ) : null}
      {!isLoading && !isError ? (
        <RunSetupPage
          key={`${selection.systemId ?? ""}:${selection.flowIds.join(",")}:${selection.reportIds.join(",")}`}
          existingFlows={selection.availableFlows}
          existingReports={reports}
          initialFlowIds={selection.flowIds}
          initialReportIds={selection.reportIds}
          onStarted={(runs) => {
            void navigate(
              runCreationHandoffPath(runs, {
                systemId: selection.systemId,
                workspaceName,
              }),
            );
          }}
        />
      ) : null}
    </section>
  );
}
