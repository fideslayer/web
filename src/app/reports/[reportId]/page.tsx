import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../../../api";
import type { WorkspaceReport } from "../../../api";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { DEFAULT_WORKSPACE_ID } from "../../../workspaceReports";

export function EditReportPage() {
  const { reportId = "" } = useParams();
  const { refresh } = useAppState();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [report, setReport] = useState<WorkspaceReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.getWorkspaceReport(DEFAULT_WORKSPACE_ID, reportId).then((loaded) => {
      if (active) setReport(loaded);
    }).catch((error_) => {
      if (active) setError(error_ instanceof Error ? error_.message : String(error_));
    });
    return () => { active = false; };
  }, [reportId]);

  if (error) return <section className="report-editor-page"><p className="error" role="alert">{error}</p></section>;
  if (!report) return <section className="report-editor-page"><p>{t("ui.workspaceReports.loading")}</p></section>;
  return <section className="report-editor-page"><div className="page-header"><p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p><h2>{t("ui.workspaceReports.edit")}</h2></div><WorkspaceReportForm initialReport={report} onSave={async (changes) => {
    await api.updateWorkspaceReport(DEFAULT_WORKSPACE_ID, report.id, changes);
    await refresh();
    void navigate(APP_PATHS.reports);
  }} /></section>;
}
