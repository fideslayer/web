import { useAppDispatch, useAppSelector } from "../app/hooks";
import {
  authRuntimeReset,
  authTokenAcquisitionFailed,
  authTokenAcquisitionStarted,
  authTokenAcquisitionSucceeded,
} from "../features/auth/auth-slice";
import {
  selectAuthTokenError,
  selectAuthTokenReady,
} from "../features/auth/auth-selectors";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useTranslation } from "../i18n";
import { setAccessTokenProvider } from "../api";
import { setAuthServiceAccessTokenProvider } from "../generated/auth-service-client";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import {
  auth0TokenFailureDiagnostic,
  clearAuth0TokenFailureSuppression,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";
import {
  setDiagnosticIdentity,
  setDiagnosticAccessTokenProvider,
} from "./auth0-diagnostic-attribution";
import { auth0Config } from "./authConfig";
import { accessTokenOptions } from "./access-token-options/access-token-options";

type GetAccessTokenSilently = (
  options?: ReturnType<typeof accessTokenOptions>,
) => Promise<string>;

type ApiTokenState = {
  error: string | null;
  isReady: boolean;
};

export function useApiTokenProvider(
  isAuthenticated: boolean,
  getAccessTokenSilently: GetAccessTokenSilently,
  userId: string | undefined,
  getIdTokenClaims: () => Promise<Record<string, unknown> | undefined>,
): ApiTokenState {
  const dispatch = useAppDispatch();
  const error = useAppSelector(selectAuthTokenError);
  const isReady = useAppSelector(selectAuthTokenReady);
  const { t } = useTranslation();
  // A ref keeps a locale switch from re-running the token effect.
  const translateReference = useRef(t);
  useEffect(() => {
    translateReference.current = t;
  }, [t]);

  useLayoutEffect(() => {
    let cancelled = false;

    if (!isAuthenticated || !userId) {
      setDiagnosticAccessTokenProvider(null);
      setAccessTokenProvider(null);
      setAuthServiceAccessTokenProvider(null);
      setRegistryAccessTokenProvider(null);
      dispatch(authRuntimeReset());
      return;
    }

    const generation = setDiagnosticIdentity(userId);
    clearAuth0TokenFailureSuppression();
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    dispatch(authTokenAcquisitionStarted());
    const provider = async (): Promise<string> =>
      getAccessTokenSilently(accessTokenOptions(auth0Config?.audience));

    void (async (): Promise<void> => {
      try {
        const token = await getAccessTokenSilently(
          accessTokenOptions(auth0Config?.audience),
        );
        if (cancelled) return;
        if (!token) {
          setDiagnosticAccessTokenProvider(null);
          setAccessTokenProvider(null);
          setAuthServiceAccessTokenProvider(null);
          setRegistryAccessTokenProvider(null);
          dispatch(
            authTokenAcquisitionFailed(
              translateReference.current("app.auth.errorApiToken"),
            ),
          );
          return;
        }

        setDiagnosticAccessTokenProvider(async () => {
          const diagnosticToken = await provider();
          // Read the SDK cache: its identity can advance before React commits.
          // Missing or changed claims fail closed; identity never leaves the client.
          const claims = await getIdTokenClaims();
          return claims?.sub === userId ? diagnosticToken : "";
        }, generation);
        setAccessTokenProvider(provider);
        setAuthServiceAccessTokenProvider(provider);
        setRegistryAccessTokenProvider(provider);
        dispatch(authTokenAcquisitionSucceeded());
      } catch (error_) {
        if (cancelled) return;
        setDiagnosticAccessTokenProvider(null);
        setAccessTokenProvider(null);
        setAuthServiceAccessTokenProvider(null);
        setRegistryAccessTokenProvider(null);
        void reportAuth0TokenFailure(
          auth0TokenFailureDiagnostic(error_),
          "api",
        );
        dispatch(
          authTokenAcquisitionFailed(
            error_ instanceof Error
              ? error_.message
              : translateReference.current("app.auth.errorApiToken"),
          ),
        );
      }
    })();

    return (): void => {
      cancelled = true;
      setDiagnosticAccessTokenProvider(null);
    };
  }, [
    dispatch,
    getAccessTokenSilently,
    getIdTokenClaims,
    isAuthenticated,
    userId,
  ]);

  return { error, isReady };
}
