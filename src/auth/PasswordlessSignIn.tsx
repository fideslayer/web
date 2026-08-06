import type auth0 from "auth0-js";
import { useEffect, useState } from "react";
import { auth0Config } from "./authConfig";
import { AuthScreen, logAuth0Error } from "./passwordlessUi";

export type PasswordlessSession = {
  accessToken: string;
  email?: string;
  name?: string;
};

export function PasswordlessSignIn({ onAuthenticated }: { onAuthenticated: (session: PasswordlessSession) => void }) {
  const [email, setEmail] = useState("");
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
    if (!webAuth || !window.location.hash) return;
    webAuth.parseHash((error, result) => {
      if (error) {
        logAuth0Error("callback failed", error);
        setStatus(error.description ?? "Authentication failed. Please try again.");
        return;
      }
      if (!result?.accessToken) return;
      window.history.replaceState({}, document.title, window.location.pathname);
      onAuthenticated({
        accessToken: result.accessToken,
        email: result.idTokenPayload?.email,
        name: result.idTokenPayload?.name,
      });
    });
  }, [onAuthenticated, webAuth]);

  return (
    <AuthScreen
      title="Sign in to FidesLayer"
      detail="Enter your email to continue to secure verification."
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!webAuth) {
            setStatus("The sign-in form is still loading. Please try again in a moment.");
            return;
          }
          const value = email.trim();
          if (!value) return;
          setStatus(null);
          webAuth.authorize({
            connection: "email",
            login_hint: value,
            prompt: "login",
          });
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
        />
        <button type="submit">Continue to verification</button>
        {status ? <p role="status">{status}</p> : null}
      </form>
    </AuthScreen>
  );
}
