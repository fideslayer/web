import { useNavigate, useSearchParams } from "react-router-dom";
import { RunSetupPage } from "../../../components/RunSetupPage";
import { useFlowsQuery } from "../../queries/flowsAndRuns";
import { useWorkspaceReportsQuery } from "../../queries/workspaceReports";
import { useTranslation } from "../../../i18n";
import { runCreationHandoffPath } from "./run-creation-handoff";
import { useWorkspaceReportScope } from "../../reports/workspace-report-scope";

export function NewRunPage() {
  const flowsQuery = useFlowsQuery();
  const { workspaceId } = useWorkspaceReportScope();
  const reportsQuery = useWorkspaceReportsQuery(workspaceId);
  const flows = flowsQuery.data ?? [];
  const reports = reportsQuery.data ?? [];
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParameters] = useSearchParams();
  const reportId = searchParameters.get("report");
  const initialReportIds =
    reportId && reports.some((report) => report.id === reportId)
      ? [reportId]
      : [];

  return (
    <section className="new-run-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.newRun.eyebrow")}</p>
        <h2>{t("ui.newRun.title")}</h2>
        <p className="muted">{t("ui.newRun.description")}</p>
      </div>
      <RunSetupPage
        existingFlows={flows}
        existingReports={reports}
        initialReportIds={initialReportIds}
        onStarted={(runs) => {
          void navigate(runCreationHandoffPath(runs));
        }}
      />
    </section>
  );
}
