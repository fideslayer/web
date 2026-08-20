import { useParams } from "react-router-dom";
import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import { SystemRunModelMap } from "../../components/SystemRunModel/SystemRunModelMap";
import "../../components/SettingsPage/settings-page.css";
import { useTranslation } from "../../i18n";
import { useWorkspaceContext } from "../../auth/workspace-context";
import { APP_PATHS } from "../paths";
import { useSystemQuery } from "../queries/workspaceData";

export function EnvironmentsPage() {
  const { t } = useTranslation();
  const systemId = decodeURIComponent(useParams().systemId ?? "");
  const systemQuery = useSystemQuery(systemId);
  const systemName = systemQuery.data?.name ?? systemId;
  const { selectedWorkspaceId } = useWorkspaceContext();
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.environments.eyebrow")}</p>
        <h2 id="environments-title">{t("ui.environments.title")}</h2>
        <p className="muted">{t("ui.environments.description")}</p>
      </div>
      <SystemRunModelMap />
      <EnvironmentSettings
        flowCreationPath={
          selectedWorkspaceId
            ? APP_PATHS.newSystemFlow(selectedWorkspaceId, systemId)
            : undefined
        }
        systemId={systemId}
        systemName={systemName}
      />
    </section>
  );
}
