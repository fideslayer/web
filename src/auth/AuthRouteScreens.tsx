import { AuthScreen } from "./AuthScreen";
import { useTranslation } from "../i18n";

export function AuthLoadingScreen() {
  const { t } = useTranslation();
  return (
    <AuthScreen
      title={t("app.auth.checkingSession.title")}
      detail={t("app.auth.checkingSession.detail")}
    />
  );
}

export function AuthErrorScreen({
  detail,
  onSignOut,
}: {
  detail: string;
  onSignOut: () => void;
}) {
  const { t } = useTranslation();
  return (
    <AuthScreen title={t("app.auth.error.title")} detail={detail}>
      <button onClick={onSignOut} type="button">
        {t("app.auth.signOut")}
      </button>
    </AuthScreen>
  );
}
