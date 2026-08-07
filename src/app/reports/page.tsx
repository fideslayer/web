import { Link } from "react-router-dom";
import { api } from "../../api";
import { APP_PATHS } from "../paths";
import { useAppState } from "../state";
import { DEFAULT_WORKSPACE_ID } from "../../workspaceReports";

export function ReportsPage() {
  const { reports, refresh } = useAppState();

  const remove = async (reportId: string) => {
    await api.deleteWorkspaceReport(DEFAULT_WORKSPACE_ID, reportId);
    await refresh();
  };

  return (
    <section className="reports-page">
      <div className="page-header">
        <p className="eyebrow">Workspace reports</p>
        <h2>Reports</h2>
        <p className="muted">Reusable report templates define the questions and evidence a Validation should collect.</p>
        <Link className="primary" to={APP_PATHS.newReport}>Create report</Link>
      </div>
      {reports.length ? <ul className="report-registry-list">
        {reports.map((report) => <li key={report.id}>
          <div><strong>{report.name}</strong><p>{report.description || "No description"}</p></div>
          <div><Link to={APP_PATHS.report(report.id)}>Edit</Link><button type="button" onClick={() => { void remove(report.id); }}>Delete</button></div>
        </li>)}
      </ul> : <p className="empty">No workspace reports yet. Create one before starting a Validation.</p>}
    </section>
  );
}
