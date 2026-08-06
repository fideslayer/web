import type auth0 from "auth0-js";
import { useEffect, useRef, useState } from "react";
import { auth0Config } from "./authConfig";
import { AuthScreen, logAuth0Error } from "./passwordlessUi";
import { clearPendingPasswordlessState, readPendingPasswordlessState, savePendingPasswordlessState } from "./passwordlessState";
import { savePasswordlessSession, type PasswordlessSession } from "./passwordlessSession";

const EMAIL_PATH = "/auth/email";
const VERIFY_PATH = "/auth/verify";

function navigateAuth(path: string) {
  window.history.pushState({}, document.title, path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function PasswordlessSignIn({ onAuthenticated }: { onAuthenticated: (session: PasswordlessSession) => void }) {
  const pendingState = readPendingPasswordlessState();
  const [email, setEmail] = useState(() => pendingState?.email ?? "");
  const [codeSent, setCodeSent] = useState(() => pendingState?.codeSent ?? false);
  const [isVerifyPage, setIsVerifyPage] = useState(() => window.location.pathname === VERIFY_PATH);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [webAuth, setWebAuth] = useState<auth0.WebAuth | null>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (window.location.hash.includes("access_token")) return;
    if (window.location.pathname !== EMAIL_PATH && window.location.pathname !== VERIFY_PATH) {
      window.history.replaceState({}, document.title, EMAIL_PATH);
      setIsVerifyPage(false);
      return;
    }
    if (isVerifyPage && !codeSent) {
      window.history.replaceState({}, document.title, EMAIL_PATH);
      setIsVerifyPage(false);
      return;
    }
    if (!isVerifyPage && codeSent) {
      window.history.replaceState({}, document.title, VERIFY_PATH);
      setIsVerifyPage(true);
    }
  }, [codeSent, isVerifyPage]);

  useEffect(() => {
    if (!email || !codeSent) return;
    savePendingPasswordlessState({ email, codeSent });
  }, [codeSent, email]);

  useEffect(() => {
    if (isVerifyPage) codeInputRef.current?.focus();
  }, [isVerifyPage]);

  useEffect(() => {
    const handlePopState = () => setIsVerifyPage(window.location.pathname === VERIFY_PATH);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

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
    window.location.replace("/");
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
        savePendingPasswordlessState({ email, codeSent: true });
        setCodeSent(true);
        navigateAuth(VERIFY_PATH);
        setStatus("A new code is on its way.");
      },
    );
  };

  const verifyCode = () => {
    if (!webAuth) {
      setStatus("The sign-in form is still loading. Please try again in a moment.");
      return;
    }
    if (code.length !== 6) {
      setStatus("Enter the six-digit code from your email.");
      codeInputRef.current?.focus();
      return;
    }
    setStatus(null);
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
  };

  const useDifferentEmail = () => {
    clearPendingPasswordlessState();
    setEmail("");
    setCode("");
    setCodeSent(false);
    setStatus(null);
    navigateAuth(EMAIL_PATH);
  };

  return (
    <AuthScreen
      title={isVerifyPage ? "Check your email" : "Sign in to FidesLayer"}
      detail={isVerifyPage ? "Enter the six-digit code we sent to continue." : "Enter your email and we’ll send you a one-time code."}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (isVerifyPage) verifyCode();
          else sendCode();
        }}
      >
        <div className="auth-progress" aria-label="Sign-in progress">
          <span className={`auth-progress-step ${isVerifyPage ? "is-complete" : "is-active"}`}>1 <span>Email</span></span>
          <span className="auth-progress-line" aria-hidden="true" />
          <span className={`auth-progress-step ${isVerifyPage ? "is-active" : ""}`}>2 <span>Verify</span></span>
        </div>
        {!isVerifyPage ? (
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
        ) : (
          <>
            <div className="auth-email-summary">
              <span className="auth-summary-label">Code sent to</span>
              <strong>{email}</strong>
            </div>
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
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                aria-describedby="passwordless-code-hint"
              />
              <p className="auth-hint" id="passwordless-code-hint">It may take a few seconds to arrive. Check your spam folder too.</p>
            </div>
            <div className="auth-inline-actions">
              <button className="auth-link-button" type="button" onClick={sendCode}>Resend code</button>
              <button className="auth-link-button" type="button" onClick={useDifferentEmail}>Use a different email</button>
            </div>
          </>
        )}
        <button className="auth-submit" type="submit" disabled={isVerifyPage && code.length !== 6}>{isVerifyPage ? "Verify and continue" : "Send verification code"}</button>
        {status ? <p className="auth-status" role="status" aria-live="polite">{status}</p> : null}
      </form>
    </AuthScreen>
  );
}
