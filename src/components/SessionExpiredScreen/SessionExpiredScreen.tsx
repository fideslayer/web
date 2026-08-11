import { AuthScreen } from "../../auth/AuthScreen";
import { FidesButton } from "../FidesButton/FidesButton";
import { useTranslation } from "../../i18n";

export function SessionExpiredScreen({ onSignIn }: { onSignIn: () => void }) {
  const { t } = useTranslation();

  return (
    <AuthScreen
      title={t("agent.sessionExpired.title")}
      detail={t("agent.sessionExpired.detail")}
    >
      <FidesButton fullWidth size="md" type="button" onClick={onSignIn}>
        {t("agent.sessionExpired.action")}
      </FidesButton>
    </AuthScreen>
  );
}
