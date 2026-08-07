import type { FormEvent, RefObject } from "react";
import { AuthScreen } from "./passwordlessUi";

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
  return (
    <AuthScreen
      title={isVerifyPage ? "Check your email" : "Sign in to FidesLayer"}
      detail={isVerifyPage ? "Enter the six-digit code we sent to continue." : "Enter your email and we’ll send you a one-time code."}
    >
      <form onSubmit={onSubmit}>
        <div className="auth-progress" aria-label="Sign-in progress">
          <span className={`auth-progress-step ${isVerifyPage ? "is-complete" : "is-active"}`}>1 <span>Email</span></span>
          <span className="auth-progress-line" aria-hidden="true" />
          <span className={`auth-progress-step ${isVerifyPage ? "is-active" : ""}`}>2 <span>Verify</span></span>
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
          {isVerifyPage ? "Verify and continue" : "Send verification code"}
        </button>
        {status ? <p className="auth-status" role="status" aria-live="polite">{status}</p> : null}
      </form>
    </AuthScreen>
  );
}

function EmailField({ email, onChange }: { email: string; onChange: (value: string) => void }) {
  return (
    <div className="auth-field">
      <label htmlFor="passwordless-email">Email address</label>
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
      <p className="auth-hint" id="passwordless-email-hint">Use the email linked to your FidesLayer account.</p>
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
  return (
    <>
      <div className="auth-email-summary"><span className="auth-summary-label">Code sent to</span><strong>{email}</strong></div>
      <div className="auth-field">
        <label htmlFor="passwordless-code">Verification code</label>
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
        <p className="auth-hint" id="passwordless-code-hint">It may take a few seconds to arrive. Check your spam folder too.</p>
      </div>
      <div className="auth-inline-actions">
        <button className="auth-link-button" type="button" onClick={onResend}>Resend code</button>
        <button className="auth-link-button" type="button" onClick={onDifferentEmail}>Use a different email</button>
      </div>
    </>
  );
}
