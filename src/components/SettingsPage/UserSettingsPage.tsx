import type { ThemeMode } from "../../theme";
import { useTranslation } from "../../i18n";
import { LanguageToggle } from "../LanguageToggle/LanguageToggle";
import { ThemeToggle } from "../ThemeToggle";
import { DevModePreference } from "./DevModePreference";
import "./settings-page.css";

export function UserSettingsPage({ initialDevMode, theme, onThemeChange }: {
  initialDevMode?: boolean;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  const { locale, setLocale, t } = useTranslation();

  return (
    <section className="settings-page" aria-labelledby="user-settings-title">
      <div className="page-header">
        <p className="eyebrow">{t("app.settings.user.eyebrow")}</p>
        <h2 id="user-settings-title">{t("app.settings.user.title")}</h2>
        <p className="muted">{t("app.settings.user.description")}</p>
      </div>
      <div className="settings-card">
        <div>
          <h3>{t("app.settings.user.appearance.title")}</h3>
          <p className="muted">{t("app.settings.user.appearance.description")}</p>
        </div>
        <ThemeToggle theme={theme} onThemeChange={onThemeChange} />
      </div>
      <div className="settings-card">
        <div>
          <h3>{t("app.settings.language.title")}</h3>
          <p className="muted">{t("app.settings.language.description")}</p>
        </div>
        <LanguageToggle locale={locale} onLocaleChange={setLocale} />
      </div>
      <div className="settings-card">
        <div>
          <h3>{t("app.settings.user.debugging.title")}</h3>
          <p className="muted">{t("app.settings.user.debugging.description")}</p>
        </div>
        <DevModePreference initialDevMode={initialDevMode} />
      </div>
    </section>
  );
}
