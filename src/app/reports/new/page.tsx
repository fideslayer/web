import { useNavigate } from "react-router-dom";
import { api } from "../../../api";
import { WorkspaceReportForm } from "../../../components/WorkspaceReportForm/WorkspaceReportForm";
import { APP_PATHS } from "../../paths";
import { useAppState } from "../../state";
import { DEFAULT_WORKSPACE_ID } from "../../../workspaceReports";

export function NewReportPage() {
  const { refresh } = useAppState();
  const navigate = useNavigate();
  return <section className="report-editor-page"><div className="page-header"><p className="eyebrow">Workspace reports</p><h2>Create report</h2></div><WorkspaceReportForm onSave={async (report) => {
    await api.createWorkspaceReport(DEFAULT_WORKSPACE_ID, report);
    await refresh();
    void navigate(APP_PATHS.reports);
  }} /></section>;
}
