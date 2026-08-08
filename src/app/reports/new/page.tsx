import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../../api";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { DEFAULT_WORKSPACE_ID } from "../../../workspaceReports";

export function NewReportPage() {
  const { refresh } = useAppState();
  const { t } = useTranslation();
  const [createdReport, setCreatedReport] = useState<{ id: string } | null>(
    null,
  );
  if (createdReport)
    return (
      <section className="report-editor-page">
        <div className="page-header">
          <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
          <h2>{t("ui.workspaceReports.create")}</h2>
        </div>
        <Link
          className="primary"
          to={`${APP_PATHS.newRun}?report=${encodeURIComponent(createdReport.id)}`}
        >
          {t("app.layout.createRun")}
        </Link>
        <Link to={APP_PATHS.reports}>{t("ui.workspaceReports.title")}</Link>
      </section>
    );
  return (
    <section className="report-editor-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
        <h2>{t("ui.workspaceReports.create")}</h2>
      </div>
      <WorkspaceReportForm
        onSave={async (report) => {
          const created = await api.createWorkspaceReport(
            DEFAULT_WORKSPACE_ID,
            report,
          );
          await refresh();
          setCreatedReport(created);
        }}
      />
    </section>
  );
}
