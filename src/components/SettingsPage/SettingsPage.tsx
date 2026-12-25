import { useTranslation } from "../../i18n";
import { RegistryUrlSection } from "./registry-url/RegistryUrlSection";
import { WorkspaceLifecycleSection } from "./workspace-lifecycle/WorkspaceLifecycleSection";
import { WorkspaceTransferSection } from "./workspace-transfer/WorkspaceTransferSection";
import "./settings-page-styles/settings-page.css";
import { ButtonLink } from "../ButtonLink/ButtonLink";

export function SettingsPage() {
  const { t } = useTranslation();

  return (
    <section className="settings-page" aria-labelledby="settings-title">
      <div className="page-header">
        <p className="eyebrow">{t("ui.settings.workspaceEyebrow")}</p>
        <h2 id="settings-title">{t("ui.settings.workspaceTitle")}</h2>
        <p className="muted">{t("ui.settings.workspaceDescription")}</p>
      </div>
      <WorkspaceTransferSection />
      <WorkspaceLifecycleSection />
      <RegistryUrlSection />
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.settings.systemsTitle")}</h3>
          <p className="muted">{t("ui.settings.systemsDescription")}</p>
        </div>
        <ButtonLink href="/environments">
          {t("ui.settings.manageSystems")}
        </ButtonLink>
      </div>
    </section>
  );
}
