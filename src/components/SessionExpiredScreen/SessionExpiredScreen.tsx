import { useState } from "react";
import { AuthScreen } from "../../auth/AuthScreen";
import { useTranslation } from "../../i18n";
import { FidesButton } from "../FidesButton/FidesButton";
import "./SessionExpiredScreen.css";

export function SessionExpiredScreen({
  onSignIn,
  onDifferentAccount,
}: {
  onSignIn: () => void;
  onDifferentAccount: () => void;
}) {
  const { t } = useTranslation();
  const [whyOpen, setWhyOpen] = useState(false);

  return (
    <AuthScreen
      title={t("app.auth.signedOut.title")}
      detail={t("app.auth.signedOut.detail")}
    >
      <button
        aria-controls="session-expired-why"
        aria-expanded={whyOpen}
        className="session-expired-disclosure"
        onClick={() => {
          setWhyOpen((open) => !open);
        }}
        type="button"
      >
        {t("app.auth.signedOut.why.trigger")}
      </button>
      {whyOpen ? (
        <p className="muted" id="session-expired-why">
          {t("app.auth.signedOut.why.detail")}
        </p>
      ) : null}
      <FidesButton fullWidth size="md" type="button" onClick={onSignIn}>
        {t("agent.sessionExpired.action")}
      </FidesButton>
      <button
        className="session-expired-link"
        onClick={onDifferentAccount}
        type="button"
      >
        {t("app.auth.signedOut.differentAccount")}
      </button>
    </AuthScreen>
  );
}
