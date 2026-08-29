import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { RunSetupPage } from "../../../components/RunSetupPage";
import { useFlowsQuery } from "../../queries/flowsAndRuns";
import { useWorkspaceReportsQuery } from "../../queries/workspaceReports";
import { useTranslation } from "../../../i18n";
import { runCreationHandoffPath } from "./run-creation-handoff";
import { runSetupSelectionFromSearchParameters } from "./runSetupSelection";
import { useWorkspaceReportScope } from "../../reports/workspace-report-scope";

export function NewRunPage() {
  const flowsQuery = useFlowsQuery();
  const { workspaceId } = useWorkspaceReportScope();
  const reportsQuery = useWorkspaceReportsQuery(workspaceId);
  const flows = flowsQuery.data ?? [];
  const reports = reportsQuery.data ?? [];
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
      <RunSetupPage
        key={`${selection.flowIds.join(",")}:${selection.reportIds.join(",")}`}
        existingFlows={flows}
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
    </section>
  );
}
