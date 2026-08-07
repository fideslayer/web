import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react";
import "./passwordless-otp.css";
import { useTranslation } from "../i18n";
import { AuthScreen } from "./AuthScreen";

type Props = {
  code: string;
  codeInputRefs: { current: Array<HTMLInputElement | null> };
  email: string;
  isVerifyPage: boolean;
  onCodeChange: (index: number, value: string) => void;
  onCodePaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onCodeKeyDown: (event: KeyboardEvent<HTMLInputElement>, index: number) => void;
  onDifferentEmail: () => void;
  onEmailChange: (value: string) => void;
  onResend: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  status: string | null;
};

export function PasswordlessSignInForm({
  code,
  codeInputRefs,
  email,
  isVerifyPage,
  onCodeChange,
  onCodePaste,
  onCodeKeyDown,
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
            codeInputRefs={codeInputRefs}
            email={email}
            onChange={onCodeChange}
            onPaste={onCodePaste}
            onKeyDown={onCodeKeyDown}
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

function VerificationFields({ code, codeInputRefs, email, onChange, onPaste, onKeyDown, onDifferentEmail, onResend }: {
  code: string;
  codeInputRefs: { current: Array<HTMLInputElement | null> };
  email: string;
  onChange: (index: number, value: string) => void;
  onPaste: (event: ClipboardEvent<HTMLInputElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>, index: number) => void;
  onDifferentEmail: () => void;
  onResend: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <div className="auth-email-summary"><span className="auth-summary-label">{t("app.auth.passwordless.codeSentTo")}</span><strong>{email}</strong></div>
      <div className="auth-field">
        <span className="auth-code-label" id="passwordless-code-label">{t("app.auth.passwordless.codeLabel")}</span>
        <div className={`auth-code-inputs ${code.length === 6 ? "is-complete" : ""}`} role="group" aria-labelledby="passwordless-code-label">
          {Array.from({ length: 6 }, (_, index) => (
            <input
              key={index}
              ref={(element) => { codeInputRefs.current[index] = element; }}
              aria-label={`${t("app.auth.passwordless.codeLabel")} ${index + 1} of 6`}
              className="auth-code-input"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              pattern="[0-9]"
              maxLength={1}
              required
              value={code[index] ?? ""}
              onChange={(event) => onChange(index, event.target.value)}
              onPaste={onPaste}
              onKeyDown={(event) => onKeyDown(event, index)}
              aria-describedby="passwordless-code-hint"
            />
          ))}
        </div>
        <p className="auth-hint" id="passwordless-code-hint">{t("app.auth.passwordless.codeHint")}</p>
      </div>
      <div className="auth-inline-actions">
        <button className="auth-link-button" type="button" onClick={onResend}>{t("app.auth.passwordless.resend")}</button>
        <button className="auth-link-button" type="button" onClick={onDifferentEmail}>{t("app.auth.passwordless.differentEmail")}</button>
      </div>
    </>
  );
}
