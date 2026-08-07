import type { FormEvent, RefObject } from "react";
import { useTranslation } from "../i18n";
import { AuthScreen } from "./AuthScreen";

type Props = {
  code: string;
  codeInputRef: RefObject<HTMLInputElement>;
  email: string;
  isVerifyPage: boolean;
  onCodeChange: (value: string) => void;
  onDifferentEmail: () => void;
  onEmailChange: (value: string) => void;
  onResend: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  status: string | null;
};

export function PasswordlessSignInForm({
  code,
  codeInputRef,
  email,
  isVerifyPage,
  onCodeChange,
  onDifferentEmail,
  onEmailChange,
  onResend,
  onSubmit,
  status,
}: Props) {
  const { t } = useTranslation();
  return (
    <AuthScreen
      title={isVerifyPage ? t("app.auth.passwordless.verifyTitle") : t("app.auth.signIn.title")}
      detail={isVerifyPage ? t("app.auth.passwordless.verifyDetail") : t("app.auth.signIn.detail")}
    >
      <form onSubmit={onSubmit}>
        <div className="auth-progress" aria-label={t("app.auth.passwordless.progress")}>
          <span className={`auth-progress-step ${isVerifyPage ? "is-complete" : "is-active"}`}>1 <span>{t("app.auth.passwordless.emailLabel")}</span></span>
          <span className="auth-progress-line" aria-hidden="true" />
          <span className={`auth-progress-step ${isVerifyPage ? "is-active" : ""}`}>2 <span>{t("app.auth.passwordless.verify")}</span></span>
        </div>
        {!isVerifyPage ? <EmailField email={email} onChange={onEmailChange} /> : (
          <VerificationFields
            code={code}
            codeInputRef={codeInputRef}
            email={email}
            onChange={onCodeChange}
            onDifferentEmail={onDifferentEmail}
            onResend={onResend}
          />
        )}
        <button className="auth-submit" type="submit" disabled={isVerifyPage && code.length !== 6}>
          {isVerifyPage ? t("app.auth.passwordless.verifyAndContinue") : t("app.auth.passwordless.sendCode")}
        </button>
        {status ? <p className="auth-status" role="status" aria-live="polite">{status}</p> : null}
      </form>
    </AuthScreen>
  );
}

function EmailField({ email, onChange }: { email: string; onChange: (value: string) => void }) {
  const { t } = useTranslation();
  return (
    <div className="auth-field">
      <label htmlFor="passwordless-email">{t("app.auth.passwordless.emailLabel")}</label>
      <input
        id="passwordless-email"
        name="email"
        required
        type="email"
        autoComplete="email"
        value={email}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby="passwordless-email-hint"
      />
      <p className="auth-hint" id="passwordless-email-hint">{t("app.auth.passwordless.emailHint")}</p>
    </div>
  );
}

function VerificationFields({ code, codeInputRef, email, onChange, onDifferentEmail, onResend }: {
  code: string;
  codeInputRef: RefObject<HTMLInputElement>;
  email: string;
  onChange: (value: string) => void;
  onDifferentEmail: () => void;
  onResend: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <div className="auth-email-summary"><span className="auth-summary-label">{t("app.auth.passwordless.codeSentTo")}</span><strong>{email}</strong></div>
      <div className="auth-field">
        <label htmlFor="passwordless-code">{t("app.auth.passwordless.codeLabel")}</label>
        <input
          ref={codeInputRef}
          id="passwordless-code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          value={code}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 6))}
          aria-describedby="passwordless-code-hint"
        />
        <p className="auth-hint" id="passwordless-code-hint">{t("app.auth.passwordless.codeHint")}</p>
      </div>
      <div className="auth-inline-actions">
        <button className="auth-link-button" type="button" onClick={onResend}>{t("app.auth.passwordless.resend")}</button>
        <button className="auth-link-button" type="button" onClick={onDifferentEmail}>{t("app.auth.passwordless.differentEmail")}</button>
      </div>
    </>
  );
}
