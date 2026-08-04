import type { Locale } from "../../i18nTranslations";
import { useTranslation } from "../../i18n";
import "../ThemeToggle/theme-toggle.css";

export function LanguageToggle({ locale, onLocaleChange }: {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}) {
  const { t } = useTranslation();

  return (
    <section className="theme-switcher" aria-label={t("app.settings.language.switcherAria")}>
      <span className="theme-switcher-label">{t("app.settings.language.title")}</span>
      <div className="theme-options language-options" role="group" aria-label={t("app.settings.language.groupAria")}>
        <button
          className={locale === "en" ? "active" : ""}
          type="button"
          aria-pressed={locale === "en"}
          onClick={() => {
            onLocaleChange("en");
          }}
        >
          {t("app.settings.language.english")}
        </button>
        <button
          className={locale === "es" ? "active" : ""}
          type="button"
          aria-pressed={locale === "es"}
          onClick={() => {
            onLocaleChange("es");
          }}
        >
          {t("app.settings.language.spanish")}
        </button>
        <button
          className={locale === "he" ? "active" : ""}
          type="button"
          aria-pressed={locale === "he"}
          onClick={() => {
            onLocaleChange("he");
          }}
        >
          {t("app.settings.language.hebrew")}
        </button>
      </div>
    </section>
  );
}
