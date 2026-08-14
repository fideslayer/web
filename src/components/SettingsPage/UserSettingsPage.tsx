import { useState } from "react";
import { Link } from "react-router-dom";
import type { ThemeMode } from "../../theme";
import { APP_PATHS } from "../../app/paths";
import { useTranslation } from "../../i18n";
import { useAuthSession } from "../../auth/auth-session-context";
import { LanguageToggle } from "../LanguageToggle/LanguageToggle";
import { ThemeToggle } from "../ThemeToggle";
import { DevModePreference } from "./DevModePreference";
import "./settings-page.css";

export function UserSettingsPage({
  initialDevMode,
  theme,
  onThemeChange,
}: {
  initialDevMode?: boolean;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
}) {
  const { locale, setLocale, t } = useTranslation();
  const authSession = useAuthSession();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function deleteAccount() {
    if (!authSession) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await authSession.onDeleteAccount();
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? error.message
          : t("app.settings.account.deleteError"),
      );
      setDeleting(false);
    }
  }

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
          <p className="muted">
            {t("app.settings.user.appearance.description")}
          </p>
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
      <div className="settings-card settings-link-card">
        <div>
          <h3>{t("ui.tokenAccess.title")}</h3>
          <p className="muted">{t("ui.tokenAccess.description")}</p>
        </div>
        <Link className="use-in-run-link" to={APP_PATHS.tokenAccess}>
          {t("ui.tokenAccess.manage")}
        </Link>
      </div>
      {authSession ? (
        <div className="settings-card settings-link-card">
          <div>
            <h3>{t("ui.settings.createWorkspaceTitle")}</h3>
            <p className="muted">{t("ui.settings.createWorkspaceDescription")}</p>
          </div>
          <Link className="use-in-run-link" to={APP_PATHS.newWorkspace(authSession.userId)}>
            {t("ui.settings.createWorkspace")}
          </Link>
        </div>
      ) : null}
      <div className="settings-card">
        <div>
          <h3>{t("app.settings.user.debugging.title")}</h3>
          <p className="muted">
            {t("app.settings.user.debugging.description")}
          </p>
        </div>
        <DevModePreference initialDevMode={initialDevMode} />
      </div>
      <div className="settings-card settings-danger-card">
        <div>
          <h3>{t("app.settings.account.deleteTitle")}</h3>
          <p className="muted">{t("app.settings.account.deleteDescription")}</p>
        </div>
        {deleteError ? (
          <p className="settings-error" role="alert">
            {deleteError}
          </p>
        ) : null}
        {!confirmingDelete ? (
          <button
            className="danger-button"
            type="button"
            onClick={() => setConfirmingDelete(true)}
          >
            {t("app.settings.account.deleteAction")}
          </button>
        ) : (
          <div
            className="delete-account-confirmation"
            role="alertdialog"
            aria-labelledby="delete-account-title"
          >
            <h4 id="delete-account-title">
              {t("app.settings.account.deleteConfirmTitle")}
            </h4>
            <p>{t("app.settings.account.deleteConfirmDescription")}</p>
            <div className="settings-actions">
              <button
                className="secondary-button"
                type="button"
                disabled={deleting}
                onClick={() => setConfirmingDelete(false)}
              >
                {t("app.settings.account.cancel")}
              </button>
              <button
                className="danger-button"
                type="button"
                disabled={deleting}
                onClick={() => void deleteAccount()}
              >
                {deleting
                  ? t("app.settings.account.deleting")
                  : t("app.settings.account.confirmDelete")}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
