import { Link, useParams } from "react-router-dom";
import { APP_PATHS } from "../../paths";
import { useTranslation } from "../../../i18n";
import { useSystemQuery } from "../../queries/workspaceData";

export function SystemPage() {
  const { systemId = "", workspaceName } = useParams();
  const { t } = useTranslation();
  const decodedSystemId = decodeURIComponent(systemId);
  const systemQuery = useSystemQuery(decodedSystemId);

  return (
    <section className="system-page" aria-labelledby="system-page-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.system.pageEyebrow")}</p>
        <h2 id="system-page-title">
          {systemQuery.data?.name ??
            decodedSystemId ??
            t("ui.system.pageEyebrow")}
        </h2>
        <p className="muted">{t("ui.system.pageDescription")}</p>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.system.configuration")}</h3>
          <p className="muted">{t("ui.system.configurationDescription")}</p>
        </div>
        <Link
          className="use-in-run-link"
          to={
            workspaceName
              ? APP_PATHS.workspaceSystemEnvironments(
                  workspaceName,
                  decodedSystemId,
                )
              : APP_PATHS.systemEnvironments(decodedSystemId)
          }
        >
          {t("ui.system.edit")}
        </Link>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.system.runsTitle")}</h3>
          <p className="muted">{t("ui.system.runsDescription")}</p>
        </div>
        <Link
          className="use-in-run-link"
          to={
            workspaceName
              ? APP_PATHS.workspaceSystemRuns(workspaceName, decodedSystemId)
              : APP_PATHS.systemRuns(decodedSystemId)
          }
        >
          {t("ui.system.runsTitle")}
        </Link>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.systemsOverview.flows")}</h3>
          <p className="muted">{t("ui.system.pageDescription")}</p>
        </div>
        <Link
          className="use-in-run-link"
          to={
            workspaceName
              ? APP_PATHS.workspaceSystemFlows(workspaceName, decodedSystemId)
              : APP_PATHS.systemFlows(decodedSystemId)
          }
        >
          {t("ui.systemsOverview.flows")}
        </Link>
      </div>
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.workspaceReports.title")}</h3>
          <p className="muted">{t("ui.workspaceReports.description")}</p>
        </div>
        <Link
          className="use-in-run-link"
          to={
            workspaceName
              ? APP_PATHS.workspaceSystemReports(workspaceName, decodedSystemId)
              : APP_PATHS.systemReports(decodedSystemId)
          }
        >
          {t("ui.workspaceReports.title")}
        </Link>
      </div>
    </section>
  );
}
