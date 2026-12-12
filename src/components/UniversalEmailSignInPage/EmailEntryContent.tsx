import { useState, type FormEvent, type RefObject } from "react";
import type { EmailSignInCopy } from "../../auth/email-sign-in-copy";
import { fillEmail } from "../../auth/email-sign-in-copy";
import { useTranslation } from "../../i18n";
import "./universal-email-sign-in.css";
import "./universal-email-status.css";
import { ArrowIcon, SpinnerIcon, XIcon } from "./email-sign-in-icons";

export type EmailEntryPhase = "idle" | "sending" | "error";

// Body of the "1 / 2 Sign in" screen. The parent wraps it in SwissAuthLayout.
export function EmailEntryContent({
  address,
  codeBusy,
  codeError,
  copy,
  email,
  formRef,
  onEmailChange,
  onSendCode,
  onSendLink,
  phase,
}: {
  address: string;
  codeBusy: boolean;
  codeError: string | null;
  copy: EmailSignInCopy;
  email: string;
  formRef: RefObject<HTMLFormElement>;
  onEmailChange: (value: string) => void;
  onSendCode: (event: FormEvent<HTMLFormElement>) => void;
  onSendLink: () => void;
  phase: EmailEntryPhase;
}) {
  const { t } = useTranslation();
  // Safari and iOS do not focus a button on click, so :focus-within alone would
  // hide the options before the click lands. Keep them once the field was focused.
  const [fieldTouched, setFieldTouched] = useState(false);
  const sending = phase === "sending";
  const failed = phase === "error";
  const statusText = sending
    ? fillEmail(copy.sending, address)
    : failed
      ? copy.sendError
      : codeError;

  return (
    <>
      <div className="swiss-auth-column">
        <h1 className="swiss-auth-title" id="universal-email-title">
          {t("app.auth.signIn.title")}
        </h1>
        <p className="swiss-auth-body-text">
          {sending ? copy.sendingDetail : copy.detail}
        </p>
      </div>
      <form
        ref={formRef}
        className="swiss-auth-column ue-form"
        onSubmit={onSendCode}
      >
        <div className="ue-field">
          <label className="swiss-auth-label" htmlFor="universal-email">
            {t("app.auth.passwordless.emailLabel")}
          </label>
          <input
            id="universal-email"
            className="ue-input"
            name="email"
            required
            type="email"
            autoComplete="email"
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
            {t("app.auth.passwordless.emailHint")}
          </p>
        </div>
        <div
          className="ue-options"
          data-visible={phase === "idle" && !fieldTouched ? "false" : "true"}
        >
          <button
            className="ue-button ue-button-ink"
            type="button"
            disabled={sending || codeBusy}
            onClick={onSendLink}
          >
            {sending ? copy.sendingButton : failed ? copy.sendAgain : copy.send}
            <ArrowIcon />
          </button>
          <button
            className="ue-text-link"
            type="submit"
            disabled={sending || codeBusy}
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
