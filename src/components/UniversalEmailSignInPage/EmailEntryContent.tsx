import { useState, type FormEvent, type RefObject } from "react";
import type { EmailSignInCopy } from "../../auth/email-sign-in/email-sign-in-copy";
import { fillEmail } from "../../auth/email-sign-in/email-sign-in-copy";
import type { SignInState } from "../../auth/sign-in-state/last-sign-in";
import { SIGN_IN_STATE_COPY } from "../../auth/sign-in-state/sign-in-state-copy";
import { useTranslation } from "../../i18n";
import "./styles/universal-email-sign-in.css";
import "./styles/universal-email-status.css";
import "./styles/universal-email-last-used.css";
import { ArrowIcon, SpinnerIcon, XIcon } from "./email-sign-in-icons";

export type EmailEntryPhase = "idle" | "sending" | "error";

// Body of the "1 / 2 Sign in" screen. The parent wraps it in SwissAuthLayout.
export function EmailEntryContent({
  address,
  codeBusy,
  codeError,
  copy,
  differentEmail,
  email,
  formRef,
  lastUsed,
  onEmailChange,
  onSendCode,
  onSendLink,
  phase,
  signInState,
}: {
  address: string;
  codeBusy: boolean;
  codeError: string | null;
  copy: EmailSignInCopy;
  differentEmail: boolean;
  email: string;
  formRef: RefObject<HTMLFormElement>;
  lastUsed: boolean;
  onEmailChange: (value: string) => void;
  onSendCode: () => void;
  onSendLink: (event: FormEvent<HTMLFormElement>) => void;
  phase: EmailEntryPhase;
  signInState: SignInState;
}) {
  const { t, locale } = useTranslation();
  // Safari and iOS do not focus a button on click, so :focus-within alone would
  // hide the options before the click lands. Keep them once the field was focused.
  const [fieldTouched, setFieldTouched] = useState(false);
  const sending = phase === "sending";
  const failed = phase === "error";
  // Figma D7 copy; the different-email path keeps the plain copy.
  const stateCopy = differentEmail
    ? null
    : SIGN_IN_STATE_COPY[locale][signInState.kind];
  const placeholder = differentEmail
    ? copy.emailPlaceholder
    : SIGN_IN_STATE_COPY[locale].placeholder;
  const title = stateCopy?.title ?? t("app.auth.signIn.title");
  const subtitle = sending
    ? copy.sendingDetail
    : (stateCopy?.detail ?? t("app.auth.passwordless.emailHint"));
  const hint = stateCopy?.hint ?? t("app.auth.passwordless.emailHint");
  const statusText = sending
    ? fillEmail(copy.sending, address)
    : failed
      ? copy.sendError
      : codeError;

  return (
    <>
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="universal-email-title">
          {title}
        </h1>
        <p className="swiss-auth-body-text">{subtitle}</p>
      </div>
      <form
        ref={formRef}
        className="swiss-auth-column ue-form"
        onSubmit={onSendLink}
      >
        <div className="ue-field">
          <div className="ue-label-row">
            <label className="swiss-auth-label" htmlFor="universal-email">
              {t("app.auth.passwordless.emailLabel")}
            </label>
            {lastUsed ? (
              <span className="ue-last-used">
                {SIGN_IN_STATE_COPY[locale].lastUsed}
              </span>
            ) : null}
          </div>
          <input
            id="universal-email"
            className="ue-input"
            name="email"
            required
            type="email"
            autoComplete="email"
            // Back from the code entry: the field takes focus so the options show at once.
            autoFocus={differentEmail}
            placeholder={placeholder}
            value={email}
            aria-invalid={failed}
            aria-describedby="universal-email-hint"
            onFocus={() => {
              setFieldTouched(true);
            }}
            onChange={(event) => {
              onEmailChange(event.target.value);
            }}
          />
          <p className="ue-hint" id="universal-email-hint">
            {hint}
          </p>
        </div>
        <div
          className="ue-options"
          data-visible={phase === "idle" && !fieldTouched ? "false" : "true"}
        >
          <button
            className="ue-button ue-button-ink"
            type="submit"
            disabled={sending || codeBusy}
          >
            {sending ? copy.sendingButton : failed ? copy.sendAgain : copy.send}
            <ArrowIcon />
          </button>
          <button
            className="ue-text-link"
            type="button"
            disabled={sending || codeBusy}
            onClick={onSendCode}
          >
            {copy.code}
          </button>
        </div>
        <div className="ue-status" role="status" aria-live="polite">
          {statusText ? (
            <p
              className={`swiss-auth-progress-status${failed || codeError ? " ue-danger" : ""}`}
            >
              {sending ? <SpinnerIcon /> : <XIcon />}
              <span className="swiss-auth-label">{statusText}</span>
            </p>
          ) : null}
        </div>
      </form>
    </>
  );
}
