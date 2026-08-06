import type auth0 from "auth0-js";
import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";
import { auth0Config } from "./authConfig";
import { AuthScreen, logAuth0Error } from "./passwordlessUi";
import { clearPendingPasswordlessState, readPendingPasswordlessState, savePendingPasswordlessState } from "./passwordlessState";
import { savePasswordlessSession, type PasswordlessSession } from "./passwordlessSession";

export function PasswordlessSignIn({ onAuthenticated }: { onAuthenticated: (session: PasswordlessSession) => void }) {
  const [email, setEmail] = useState(() => readPendingPasswordlessState()?.email ?? "");
  const [codeSent, setCodeSent] = useState(() => readPendingPasswordlessState()?.codeSent ?? false);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [webAuth, setWebAuth] = useState<auth0.WebAuth | null>(null);
  const codeInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  useEffect(() => {
    if (!email || !codeSent) return;
    savePendingPasswordlessState({ email, codeSent });
  }, [codeSent, email]);
  useEffect(() => {
    if (codeSent) codeInputRefs.current[0]?.focus();
  }, [codeSent]);
  useEffect(() => {
    let active = true;
    void import("auth0-js")
      .then(({ default: auth0 }) => {
        if (!active || !auth0Config) return;
        setWebAuth(
          new auth0.WebAuth({
            audience: auth0Config.audience,
            clientID: auth0Config.clientId,
            domain: auth0Config.domain,
            redirectUri: window.location.origin,
            responseType: "token id_token",
            scope: "openid profile email",
          }),
        );
      })
      .catch(() => {
        if (active) setStatus("The sign-in form could not load. Please refresh and try again.");
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!webAuth || !window.location.hash.includes("access_token")) return;
    webAuth.parseHash((error, result) => {
      if (error) {
        logAuth0Error("callback failed", error);
        setStatus(error.description ?? "Authentication failed. Please request a new code.");
        return;
      }
      if (!result?.accessToken) return;
      window.history.replaceState({}, document.title, window.location.pathname);
      completeAuthentication({
        accessToken: result.accessToken,
        email: result.idTokenPayload?.email,
        name: result.idTokenPayload?.name,
        expiresAt: typeof result.expiresIn === "number" ? Date.now() + result.expiresIn * 1000 : undefined,
      });
    });
  }, [onAuthenticated, webAuth]);

  const completeAuthentication = (session: PasswordlessSession) => {
    savePasswordlessSession(session);
    clearPendingPasswordlessState();
    onAuthenticated(session);
  };

  const sendCode = () => {
    if (!webAuth) {
      setStatus("The sign-in form is still loading. Please try again in a moment.");
      return;
    }
    setStatus(null);
    webAuth.passwordlessStart(
      { connection: "email", email, send: "code" },
      (error) => {
        if (error) {
          logAuth0Error("start failed", error);
          setStatus(error.description ?? "We couldn’t send the code. Please try again.");
          return;
        }
        setCodeSent(true);
        setStatus("A new code is on its way.");
      },
    );
  };

  const focusCodeInput = (index: number) => {
    codeInputRefs.current[Math.max(0, Math.min(index, 5))]?.focus();
  };
  const handleCodeChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    if (digits.length > 1) {
      setCode(digits);
      focusCodeInput(digits.length);
      return;
    }
    setCode(`${code.slice(0, index)}${digits}${code.slice(index + 1)}`.slice(0, 6));
    if (digits && index < 5) focusCodeInput(index + 1);
  };
  const handleCodeKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !code[index] && index > 0) focusCodeInput(index - 1);
  };
  const handleCodePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    focusCodeInput(digits.length);
  };

  return (
    <AuthScreen
      title={codeSent ? "Check your email" : "Sign in to FidesLayer"}
      detail={codeSent ? "Enter the 6-digit code we sent you." : "Enter your email to continue."}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!webAuth) {
            setStatus("The sign-in form is still loading. Please try again in a moment.");
            return;
          }
          setStatus(null);
          if (!codeSent) {
            sendCode();
            return;
          }
          if (code.length !== 6) {
            setStatus("Enter the six-digit code from your email.");
            codeInputRefs.current[0]?.focus();
            return;
          }
          webAuth.passwordlessLogin(
            { connection: "email", email, verificationCode: code },
            (error, result) => {
              if (error) {
                logAuth0Error("verify failed", error);
                setStatus(error.description ?? "The code was rejected. Please request a new one.");
                return;
              }
              if (!result?.accessToken) {
                setStatus("Auth0 returned no access token. Please request a new code.");
                return;
              }
              completeAuthentication({
                accessToken: result.accessToken,
                email: result.idTokenPayload?.email,
                name: result.idTokenPayload?.name,
                expiresAt: typeof result.expiresIn === "number" ? Date.now() + result.expiresIn * 1000 : undefined,
              });
            },
          );
        }}
      >
        <div className="auth-progress" aria-label="Sign-in progress">
          <span className="auth-progress-step is-complete">1 <span>Email</span></span>
          <span className="auth-progress-line" aria-hidden="true" />
          <span className={`auth-progress-step ${codeSent ? "is-active" : ""}`}>2 <span>Verify</span></span>
        </div>
        {codeSent ? (
          <div className="auth-email-summary" aria-label="Verification email">
            <span className="auth-summary-label">Code sent to</span>
            <a className="auth-email-link" href={`mailto:${email}`}>{email}</a>
          </div>
        ) : (
          <div className="auth-field">
            <label htmlFor="passwordless-email">Email address</label>
            <input
              id="passwordless-email"
              name="email"
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby="passwordless-email-hint"
            />
            <p className="auth-hint" id="passwordless-email-hint">Use the email linked to your FidesLayer account.</p>
          </div>
        )}
        {codeSent ? (
          <>
            <div className="auth-field">
              <label htmlFor="passwordless-code-0">Verification code</label>
              <div className="auth-code-inputs" role="group" aria-label="6-digit verification code">
                {Array.from({ length: 6 }, (_, index) => (
                  <input
                    key={index}
                    ref={(element) => { codeInputRefs.current[index] = element; }}
                    id={`passwordless-code-${index}`}
                    name={index === 0 ? "code" : undefined}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    pattern="[0-9]"
                    maxLength={1}
                    required
                    value={code[index] ?? ""}
                    onChange={(event) => handleCodeChange(index, event.target.value)}
                    onKeyDown={(event) => handleCodeKeyDown(index, event)}
                    onPaste={handleCodePaste}
                    aria-label={`Verification code digit ${index + 1}`}
                  />
                ))}
              </div>
            </div>
            <div className="auth-inline-actions">
              <button className="auth-link-button" type="button" onClick={sendCode}>Resend code</button>
              <button
                className="auth-link-button"
                type="button"
                onClick={() => {
                  clearPendingPasswordlessState();
                  setEmail("");
                  setCode("");
                  setCodeSent(false);
                  setStatus(null);
                }}
              >
                Use a different email
              </button>
            </div>
          </>
        ) : null}
        <button className="auth-submit" type="submit" disabled={codeSent && code.length !== 6}>{codeSent ? "Verify and continue" : "Send verification code"}</button>
        {status ? <p className="auth-status" role="status" aria-live="polite">{status}</p> : null}
      </form>
    </AuthScreen>
  );
}
