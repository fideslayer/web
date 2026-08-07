import { useAuth0 } from "@auth0/auth0-react";
import auth0 from "auth0-js";
import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { router } from "../app/router";
import { api, setAccessTokenProvider } from "../api";
import {
  clearSharedSession,
  publishSharedSession,
  subscribeToSharedSession,
} from "./sessionBroadcast";
import { PasswordlessSignIn } from "./PasswordlessSignIn";
import { clearPasswordlessSession, readPasswordlessSession, type PasswordlessSession } from "./passwordlessSession";
import { clearPendingPasswordlessState } from "./passwordlessState";
import { AuthSessionProvider } from "./auth-session-context";
import { useTranslation } from "../i18n";
import { AuthScreen } from "./AuthScreen";
import { auth0Config } from "./authConfig";

const EXPLICIT_LOGOUT_KEY = "fideslayer.auth.explicit-logout";

const LazyAgentRuntimeProvider = lazy(async () => {
  const module = await import("../agent/AgentRuntimeProvider");
  return { default: module.AgentRuntimeProvider };
});

export function AuthenticatedApp() {
  const { t } = useTranslation();
  const {
    error,
    getAccessTokenSilently,
    isAuthenticated,
    isLoading,
    logout,
    user,
  } = useAuth0();
  const [passwordlessSession, setPasswordlessSession] = useState<PasswordlessSession | null>(() => readPasswordlessSession());
  const [skipSilentRecovery] = useState(() => window.sessionStorage.getItem(EXPLICIT_LOGOUT_KEY) === "1");

  useEffect(() => subscribeToSharedSession(setPasswordlessSession, () => setPasswordlessSession(null)), []);

  const handlePasswordlessAuthenticated = useCallback((session: PasswordlessSession) => {
    window.sessionStorage.removeItem(EXPLICIT_LOGOUT_KEY);
    setPasswordlessSession(session);
    publishSharedSession(session);
  }, []);

  const handleSignOut = useCallback(() => {
    window.sessionStorage.setItem(EXPLICIT_LOGOUT_KEY, "1");
    clearPasswordlessSession();
    clearPendingPasswordlessState();
    clearSharedSession();
    setPasswordlessSession(null);
    void logout({ logoutParams: { returnTo: window.location.origin } });
  }, [logout]);

  const handleDeleteAccount = useCallback(async () => {
    await api.deleteAccount();
    clearPasswordlessSession();
    clearSharedSession();
    setPasswordlessSession(null);
    await logout({ logoutParams: { returnTo: window.location.origin } });
  }, [logout]);

  useEffect(() => {
    if (skipSilentRecovery || passwordlessSession || window.location.pathname.startsWith("/auth/") || window.location.hash.includes("access_token")) return;
    if (!auth0Config) return;
    const webAuth = new auth0.WebAuth({
      audience: auth0Config.audience,
      clientID: auth0Config.clientId,
      domain: auth0Config.domain,
      redirectUri: window.location.origin,
      responseType: "token id_token",
      scope: "openid profile email",
    });
    webAuth.checkSession(
      { audience: auth0Config.audience, responseType: "token id_token", scope: "openid profile email" },
      (sessionError, result) => {
        if (sessionError || !result?.accessToken) return;
        handlePasswordlessAuthenticated({
          accessToken: result.accessToken,
          email: result.idTokenPayload?.email,
          name: result.idTokenPayload?.name,
          expiresAt: typeof result.expiresIn === "number" ? Date.now() + result.expiresIn * 1000 : undefined,
        });
      },
    );
  }, [handlePasswordlessAuthenticated, passwordlessSession, skipSilentRecovery]);

  const [agentToken, setAgentToken] = useState<string | null>(null);
  useEffect(() => {
    if (passwordlessSession) {
      setAgentToken(passwordlessSession.accessToken);
      setAccessTokenProvider(async () => passwordlessSession.accessToken);
      return () => {
        setAgentToken(null);
        setAccessTokenProvider(null);
      };
    }
    if (!isAuthenticated) {
      setAgentToken(null);
      setAccessTokenProvider(null);
      return;
    }

    let cancelled = false;
    const syncToken = async () => {
      const token = await getAccessTokenSilently();
      if (!cancelled) {
        setAgentToken(token);
        setAccessTokenProvider(async () => token);
      }
    };
    void syncToken();

    return () => {
      cancelled = true;
      setAgentToken(null);
      setAccessTokenProvider(null);
    };
  }, [getAccessTokenSilently, isAuthenticated, passwordlessSession]);

  useEffect(() => {
    if ((!passwordlessSession && !isAuthenticated) || !window.location.pathname.startsWith("/auth/")) {
      return;
    }
    window.location.replace("/");
  }, [isAuthenticated, passwordlessSession]);
  if (isLoading) {
    return <AuthScreen title={t("app.auth.checkingSession.title")} detail={t("app.auth.checkingSession.detail")} />;
  }
  if (error) {
    return <AuthScreen title={t("app.auth.error.title")} detail={error.message} />;
  }
  if (window.location.pathname.startsWith("/auth/") && (isAuthenticated || passwordlessSession)) {
    return <AuthScreen title={t("app.auth.checkingSession.title")} detail={t("app.auth.checkingSession.detail")} />;
  }

  if (!isAuthenticated && !passwordlessSession) {
    return <PasswordlessSignIn onAuthenticated={handlePasswordlessAuthenticated} />;
  }

  return (
    <AuthSessionProvider
      email={passwordlessSession?.email ?? passwordlessSession?.name ?? user?.email ?? user?.name ?? "Signed in"}
      onDeleteAccount={handleDeleteAccount}
      onSignOut={handleSignOut}
    >
      <Suspense fallback={<AuthScreen title={t("app.auth.checkingSession.title")} detail={t("app.auth.checkingSession.detail")} />}>
        <LazyAgentRuntimeProvider token={agentToken}>
          <RouterProvider router={router} />
        </LazyAgentRuntimeProvider>
      </Suspense>
    </AuthSessionProvider>
  );
}
