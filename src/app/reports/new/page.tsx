import { useNavigate } from "react-router-dom";
import { api } from "../../../api";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { useTranslation } from "../../../i18n";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { DEFAULT_WORKSPACE_ID } from "../../../workspaceReports";

export function NewReportPage() {
  const { refresh } = useAppState();
  const { t } = useTranslation();
  const navigate = useNavigate();
  return <section className="report-editor-page"><div className="page-header"><p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p><h2>{t("ui.workspaceReports.create")}</h2></div><WorkspaceReportForm onSave={async (report) => {
    await api.createWorkspaceReport(DEFAULT_WORKSPACE_ID, report);
    await refresh();
    void navigate(APP_PATHS.reports);
  }} /></section>;
}
