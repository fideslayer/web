import { Link } from "react-router-dom";
import type { AuthSessionContextValue } from "../../auth/auth-session-context";
import { APP_PATHS } from "../paths";
import { useTranslation } from "../../i18n";

export function WorkspaceCreationLink({
  authSession,
}: {
  authSession: AuthSessionContextValue | null;
}) {
  const { t } = useTranslation();
  if (!authSession) return null;

  return (
    <div className="settings-card settings-link-card">
      <div>
        <h3>{t("ui.settings.createWorkspaceTitle")}</h3>
        <p className="muted">{t("ui.settings.createWorkspaceDescription")}</p>
      </div>
      <Link
        className="use-in-run-link"
        to={APP_PATHS.newWorkspace(authSession.userId)}
      >
        {t("ui.settings.createWorkspace")}
      </Link>
    </div>
  );
}
