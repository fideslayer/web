import type auth0 from "auth0-js";
import { useEffect, useState } from "react";
import { auth0Config } from "./authConfig";
import { AuthScreen, logAuth0Error } from "./passwordlessUi";
import { clearPendingPasswordlessState, readPendingPasswordlessState, savePendingPasswordlessState } from "./passwordlessState";
import { savePasswordlessSession, type PasswordlessSession } from "./passwordlessSession";

export function PasswordlessSignIn({ onAuthenticated }: { onAuthenticated: (session: PasswordlessSession) => void }) {
  const [email, setEmail] = useState(() => readPendingPasswordlessState()?.email ?? "");
  const [codeSent, setCodeSent] = useState(() => readPendingPasswordlessState()?.codeSent ?? false);
  const [status, setStatus] = useState<string | null>(null);
  const [webAuth, setWebAuth] = useState<auth0.WebAuth | null>(null);
  useEffect(() => {
    if (!email || !codeSent) return;
    savePendingPasswordlessState({ email, codeSent });
  }, [codeSent, email]);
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

  return (
    <AuthScreen
      title="Sign in to FidesLayer"
      detail="Enter your email and we’ll send you a one-time code."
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
            webAuth.passwordlessStart(
              { connection: "email", email, send: "code" },
              (error) => {
                if (error) {
                  logAuth0Error("start failed", error);
                  setStatus(error.description ?? "We couldn’t send the code. Please try again.");
                  return;
                }
                setCodeSent(true);
                setStatus("Check your email and enter the six-digit code.");
              },
            );
            return;
          }

          const code = new FormData(event.currentTarget).get("code");
          if (typeof code !== "string" || !code.trim()) return;
          webAuth.passwordlessLogin(
            { connection: "email", email, verificationCode: code.trim() },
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
        <label htmlFor="passwordless-email">Email address</label>
        <input
          id="passwordless-email"
          name="email"
          required
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          readOnly={codeSent}
        />
        {codeSent ? (
          <>
            <label htmlFor="passwordless-code">Verification code</label>
            <input id="passwordless-code" name="code" inputMode="numeric" required />
            <button
              type="button"
              onClick={() => {
                clearPendingPasswordlessState();
                setEmail("");
                setCodeSent(false);
                setStatus(null);
              }}
            >
              Use a different email
            </button>
          </>
        ) : null}
        <button type="submit">{codeSent ? "Verify code" : "Send code"}</button>
        {status ? <p role="status">{status}</p> : null}
      </form>
    </AuthScreen>
  );
}
