import type { FormEvent, RefObject } from "react";
import type { TranslationKey } from "../i18n";
import { inboxProviders } from "./inbox-providers";

// Hook-free form markup shared by the client sign-in and the server-rendered card (same box, no layout shift).
export function SignInFormFields({
  t,
  email,
  onEmailChange,
  onSubmit,
  onMagicLink,
  isSubmitting,
  status,
  linkSent,
  formRef,
  serverRender = false,
}: {
  t: (key: TranslationKey) => string;
  email: string;
  onEmailChange: (email: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onMagicLink: () => void;
  isSubmitting: boolean;
  status: string | null;
  linkSent: boolean;
  formRef?: RefObject<HTMLFormElement>;
  // Server copy: no input name and a disabled submit, so a pre-hydration submit cannot send the email.
  serverRender?: boolean;
}) {
  return (
    <form ref={formRef} onSubmit={onSubmit}>
      <div className="auth-field">
        <label htmlFor="universal-email">
          {t("app.auth.passwordless.emailLabel")}
        </label>
        <input
          id="universal-email"
          name={serverRender ? undefined : "email"}
          required
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            onEmailChange(event.target.value);
          }}
          aria-describedby="universal-email-hint"
        />
        <p className="auth-hint" id="universal-email-hint">
          {t("app.auth.passwordless.emailHint")}
        </p>
      </div>
      <button
        className="auth-submit"
        type="submit"
        disabled={isSubmitting || serverRender}
      >
        {t("app.auth.passwordless.sendCode")}
      </button>
      <button
        className="auth-submit"
        type="button"
        disabled={isSubmitting}
        onClick={onMagicLink}
      >
        {t("app.auth.magicLink.send")}
      </button>
      {status ? (
        <p className="auth-status" role="status" aria-live="polite">
          {status}
        </p>
      ) : null}
      {linkSent ? (
        <>
          <p className="auth-hint">{t("app.auth.magicLink.openInbox")}</p>
          <ul className="auth-inbox-links">
            {inboxProviders.map((provider) => (
              <li key={provider.name}>
                <a
                  className="auth-inbox-link"
                  href={provider.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {provider.name}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </form>
  );
}
