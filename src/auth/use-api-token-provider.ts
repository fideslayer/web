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
import { useLayoutEffect } from "react";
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
): ApiTokenState {
  const dispatch = useAppDispatch();
  const error = useAppSelector(selectAuthTokenError);
  const isReady = useAppSelector(selectAuthTokenReady);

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
              "Unable to acquire an API access token.",
            ),
          );
          return;
        }

        setDiagnosticAccessTokenProvider(provider, generation);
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
              : "Unable to acquire an API access token.",
          ),
        );
      }
    })();

    return (): void => {
      cancelled = true;
      setDiagnosticAccessTokenProvider(null);
    };
  }, [dispatch, getAccessTokenSilently, isAuthenticated, userId]);

  return { error, isReady };
}
