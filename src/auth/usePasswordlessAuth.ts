import type auth0 from "auth0-js";
import { useEffect, useState } from "react";
import { auth0Config } from "./authConfig";
import { logAuth0Error } from "./passwordlessUi";
import { clearPendingPasswordlessState } from "./passwordlessState";
import { savePasswordlessSession, type PasswordlessSession } from "./passwordlessSession";

export function usePasswordlessAuth(onAuthenticated: (session: PasswordlessSession) => void) {
  const [status, setStatus] = useState<string | null>(null);
  const [webAuth, setWebAuth] = useState<auth0.WebAuth | null>(null);

  useEffect(() => {
    let active = true;
    void import("auth0-js")
      .then(({ default: auth0 }) => {
        if (!active || !auth0Config) return;
        setWebAuth(new auth0.WebAuth({
          audience: auth0Config.audience,
          clientID: auth0Config.clientId,
          domain: auth0Config.domain,
          redirectUri: window.location.origin,
          responseType: "token id_token",
          scope: "openid profile email",
        }));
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
      const session = {
        accessToken: result.accessToken,
        email: result.idTokenPayload?.email,
        name: result.idTokenPayload?.name,
        expiresAt: typeof result.expiresIn === "number" ? Date.now() + result.expiresIn * 1000 : undefined,
      };
      savePasswordlessSession(session);
      clearPendingPasswordlessState();
      onAuthenticated(session);
      window.location.replace("/");
    });
  }, [onAuthenticated, webAuth]);

  return { setStatus, status, webAuth };
}
