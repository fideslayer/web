import { literal } from "../../type-assertions";
import "./auth-callback-status.css";
import { useTranslation } from "../../i18n";
import { AuthScreen } from "../AuthScreen";

const CALLBACK_STEPS = literal([
  "app.auth.callback.step.verifyIdentity",
  "app.auth.callback.step.establishSession",
  "app.auth.callback.step.openWorkspace",
]);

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
        <div aria-hidden="true" className="auth-callback-spinner" />
        <ol className="auth-callback-steps">
          {CALLBACK_STEPS.map((step, index) => (
            <li
              className={index === 0 ? "is-complete" : "is-pending"}
              key={step}
            >
              {t(step)}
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
