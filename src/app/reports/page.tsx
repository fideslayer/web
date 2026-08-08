import { Link } from "react-router-dom";
import { api } from "../../api";
import { useTranslation } from "../../i18n";
import { APP_PATHS } from "../paths";
import { useAppState } from "../state";
import { DEFAULT_WORKSPACE_ID } from "../../workspaceReports";

export function ReportsPage() {
  const { reports, refresh } = useAppState();
  const { t } = useTranslation();

  const remove = async (reportId: string) => {
    await api.deleteWorkspaceReport(DEFAULT_WORKSPACE_ID, reportId);
    await refresh();
  };

  return (
    <section className="reports-page">
      <div className="page-header">
        <p className="eyebrow">{t("ui.workspaceReports.eyebrow")}</p>
        <h2>{t("ui.workspaceReports.title")}</h2>
        <p className="muted">{t("ui.workspaceReports.description")}</p>
        <Link className="primary" to={APP_PATHS.newReport}>
          {t("ui.workspaceReports.create")}
        </Link>
      </div>
      {reports.length ? (
        <ul className="report-registry-list">
          {reports.map((report) => (
            <li key={report.id}>
              <div>
                <strong>{report.name}</strong>
                <p>
                  {report.description || t("ui.workspaceReports.noDescription")}
                </p>
              </div>
              <div>
                <Link to={APP_PATHS.report(report.id)}>
                  {t("ui.workspaceReports.edit")}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    void remove(report.id);
                  }}
                >
                  {t("ui.workspaceReports.delete")}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <p>{t("ui.workspaceReports.empty")}</p>
          <Link className="primary" to={APP_PATHS.newReport}>
            {t("ui.workspaceReports.create")}
          </Link>
        </div>
      )}
    </section>
  );
}
