import { useNavigate, useParams } from "react-router-dom";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import {
  useUpdateWorkspaceReportMutation,
  useWorkspaceReportQuery,
} from "../../queries/workspaceReports";
import { useWorkspaceReportScope } from "../workspace-report-scope";

export function EditReportPage() {
  const { reportId = "" } = useParams();
  const { workspaceId, workspaceName } = useWorkspaceReportScope();
  const reportQuery = useWorkspaceReportQuery(workspaceId, reportId);
  const updateReport = useUpdateWorkspaceReportMutation(workspaceId);
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (reportQuery.error)
    return (
      <section className="report-editor-page">
        <p className="error" role="alert">
          {reportQuery.error instanceof Error
            ? reportQuery.error.message
            : String(reportQuery.error)}
        </p>
      </section>
    );
  if (!reportQuery.data)
    return (
      <section className="report-editor-page">
        <p>{t("ui.workspaceReports.loading")}</p>
      </section>
    );

  const report = reportQuery.data;
  return (
    <section className="report-editor-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
        <h2>{t("ui.workspaceReports.edit")}</h2>
      </div>
      <WorkspaceReportForm
        initialReport={report}
        onSave={async (changes) => {
          await updateReport.mutateAsync({
            reportId: report.id,
            report: changes,
          });
          void navigate(APP_PATHS.workspaceReports(workspaceName));
        }}
      />
    </section>
  );
}
