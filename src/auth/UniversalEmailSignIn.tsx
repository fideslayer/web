import type { FormEvent } from "react";
import { useState } from "react";
import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { useTranslation } from "../i18n";
import {
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./authConfig";
import { AuthScreen } from "./AuthScreen";

type LoginWithRedirect = (options?: RedirectLoginOptions) => Promise<void>;

export function UniversalEmailSignIn({
  loginWithRedirect,
  returnTo = "/",
}: {
  loginWithRedirect: LoginWithRedirect;
  returnTo?: string;
}) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setStatus(null);
    try {
      await loginWithRedirect({
        appState: { returnTo },
        authorizationParams: {
          audience: auth0Config?.audience,
          connection: "email",
          login_hint: email.trim(),
          redirect_uri: auth0RedirectUri,
          scope: auth0AuthorizationScope,
        },
      });
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : t("app.auth.error.title"),
      );
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title={t("app.auth.signIn.title")}
      detail={t("app.auth.signIn.detail")}
    >
      <form
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
      >
        <div className="auth-field">
          <label htmlFor="universal-email">
            {t("app.auth.passwordless.emailLabel")}
          </label>
          <input
            id="universal-email"
            name="email"
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
            aria-describedby="universal-email-hint"
          />
          <p className="auth-hint" id="universal-email-hint">
            {t("app.auth.passwordless.emailHint")}
          </p>
        </div>
        <button className="auth-submit" type="submit" disabled={isSubmitting}>
          {t("app.auth.passwordless.sendCode")}
        </button>
        {status ? (
          <p className="auth-status" role="status" aria-live="polite">
            {status}
          </p>
        ) : null}
      </form>
    </AuthScreen>
  );
}
