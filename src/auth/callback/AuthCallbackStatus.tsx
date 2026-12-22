import "./auth-callback-status.css";
import { useTranslation } from "../../i18n";
import { AuthScreen } from "../screens/AuthScreen";

const CALLBACK_STEPS = [
  "app.auth.callback.step.verifyIdentity",
  "app.auth.callback.step.establishSession",
  "app.auth.callback.step.openWorkspace",
] as const;

export function AuthCallbackStatus() {
  const { t } = useTranslation();

  return (
    <AuthScreen
      title={t("app.auth.callback.title")}
      detail={t("app.auth.callback.detail")}
    >
      <section
        aria-live="polite"
        aria-label={t("app.auth.callback.title")}
        className="auth-callback-status"
        role="status"
      >
        <div aria-hidden="true" className="auth-callback-progress">
          <div className="auth-callback-spinner" />
          <div className="auth-callback-progress-track">
            <span className="auth-callback-progress-value" />
          </div>
        </div>
        <ol className="auth-callback-steps">
          {CALLBACK_STEPS.map((step, index) => (
            <li
              className={index === 0 ? "is-complete" : "is-pending"}
              key={step}
            >
              <span className="auth-callback-step-indicator" />
              <span>{t(step)}</span>
            </li>
          ))}
        </ol>
        <p className="auth-callback-privacy">
          {t("app.auth.callback.privacy")}
        </p>
      </section>
    </AuthScreen>
  );
}
