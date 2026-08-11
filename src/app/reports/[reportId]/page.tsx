import { useNavigate, useParams } from "react-router-dom";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { DEFAULT_WORKSPACE_ID } from "../../../workspaceReports";
import { APP_PATHS } from "../../paths";
import {
  useUpdateWorkspaceReportMutation,
  useWorkspaceReportQuery,
} from "../../queries/workspaceReports";

export function EditReportPage() {
  const { reportId = "" } = useParams();
  const reportQuery = useWorkspaceReportQuery(DEFAULT_WORKSPACE_ID, reportId);
  const updateReport = useUpdateWorkspaceReportMutation(DEFAULT_WORKSPACE_ID);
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
          void navigate(APP_PATHS.reports);
        }}
      />
    </section>
  );
}
