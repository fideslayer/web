import type { ThemeMode } from "../../theme-mode/theme";
import { useTranslation } from "../../i18n";
import "./theme-toggle.css";

export function ThemeToggle({
  theme,
  onThemeChange,
}: {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  const { t } = useTranslation();

  return (
    <section
      className="theme-switcher"
      aria-label={t("app.theme.switcherAria")}
    >
      <span className="theme-switcher-label">{t("app.theme.label")}</span>
      <div
        className="theme-options"
        role="group"
        aria-label={t("app.theme.groupAria")}
      >
        <button
          className={theme === "light" ? "active" : ""}
          type="button"
          aria-pressed={theme === "light"}
          onClick={() => {
            onThemeChange("light");
          }}
        >
          {t("app.theme.light")}
        </button>
        <button
          className={theme === "dark" ? "active" : ""}
          type="button"
          aria-pressed={theme === "dark"}
          onClick={() => {
            onThemeChange("dark");
          }}
        >
          {t("app.theme.dark")}
        </button>
      </div>
    </section>
  );
}
