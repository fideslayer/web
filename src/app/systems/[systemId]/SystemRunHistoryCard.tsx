import { Link } from "react-router-dom";
import { APP_PATHS } from "../../../paths";
import { useTranslation } from "../../../../i18n";

type SystemRunHistoryCardProps = {
  systemId: string;
  workspaceName: string | undefined;
};

export function SystemRunHistoryCard({
  systemId,
  workspaceName,
}: SystemRunHistoryCardProps) {
  const { t } = useTranslation();
  const historyPath = workspaceName
    ? APP_PATHS.workspaceSystemRunHistory(workspaceName, systemId)
    : APP_PATHS.systemRunHistory(systemId);

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.system.runHistory")}</h3>
        <p className="muted">{t("ui.system.runHistoryDescription")}</p>
      </div>
      <Link className="use-in-run-link" to={historyPath}>
        {t("ui.system.runHistory")}
      </Link>
    </div>
  );
}
