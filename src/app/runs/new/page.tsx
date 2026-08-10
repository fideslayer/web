import { useNavigate, useSearchParams } from "react-router-dom";
import { RunSetupPage } from "../../../components/RunSetupPage";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { useWorkspaceReportsQuery } from "../../queries/workspaceReports";
import { DEFAULT_WORKSPACE_ID } from "../../../workspaceReports";
import { useTranslation } from "../../../i18n";

export function NewRunPage() {
  const { flows, refresh } = useAppState();
  const reportsQuery = useWorkspaceReportsQuery(DEFAULT_WORKSPACE_ID);
  const reports = reportsQuery.data ?? [];
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get("report");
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
        onStarted={async () => {
          await refresh();
          void navigate(APP_PATHS.releaseReview);
        }}
      />
    </section>
  );
}
