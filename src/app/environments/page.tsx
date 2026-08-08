import { EnvironmentSettings } from "../../components/SettingsPage/EnvironmentSettings";
import { SystemRunModelMap } from "../../components/SystemRunModel/SystemRunModelMap";
import "../../components/SettingsPage/settings-page.css";
import { useTranslation } from "../../i18n";
import { useParams } from "react-router-dom";

export function EnvironmentsPage() {
  const { t } = useTranslation();
  const systemName = decodeURIComponent(useParams().systemId ?? "");
  return (
    <section className="settings-page" aria-labelledby="environments-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.environments.eyebrow")}</p>
        <h2 id="environments-title">{t("ui.environments.title")}</h2>
        <p className="muted">{t("ui.environments.description")}</p>
      </div>
      <SystemRunModelMap />
      <EnvironmentSettings systemName={systemName} />
    </section>
  );
}
