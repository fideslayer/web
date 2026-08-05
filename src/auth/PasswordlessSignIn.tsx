import type auth0 from "auth0-js";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { auth0Config } from "./authConfig";

export type PasswordlessSession = {
  accessToken: string;
  email?: string;
  name?: string;
};

export function PasswordlessSignIn({ onAuthenticated }: { onAuthenticated: (session: PasswordlessSession) => void }) {
  const [email, setEmail] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [webAuth, setWebAuth] = useState<auth0.WebAuth | null>(null);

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
      onAuthenticated({ accessToken: result.accessToken, email: result.idTokenPayload?.email, name: result.idTokenPayload?.name });
    });
  }, [onAuthenticated, webAuth]);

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
              onAuthenticated({
                accessToken: result.accessToken,
                email: result.idTokenPayload?.email,
                name: result.idTokenPayload?.name,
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
          </>
        ) : null}
        <button type="submit">{codeSent ? "Verify code" : "Send code"}</button>
        {status ? <p role="status">{status}</p> : null}
      </form>
    </AuthScreen>
  );
}
function logAuth0Error(label: string, error: { code?: string; description?: string; name?: string; requestId?: string; statusCode?: number }) {
  console.error(`[auth0-passwordless] ${label}`, {
    code: error.code,
    description: error.description,
    name: error.name,
    requestId: (error as unknown as { requestId?: string }).requestId,
    statusCode: error.statusCode,
  });
}

function AuthScreen({ children, detail, title }: { children?: ReactNode; detail: string; title: string }) {
  return (
    <main className="auth-screen" aria-labelledby="auth-screen-title">
      <section className="auth-card">
        <p className="eyebrow">Secure access</p>
        <h1 id="auth-screen-title">{title}</h1>
        <p className="muted">{detail}</p>
        {children ? <div className="auth-actions">{children}</div> : null}
      </section>
    </main>
  );
}
