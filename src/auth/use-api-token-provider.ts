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
import { useEffect } from "react";
import { setAccessTokenProvider } from "../api";
import { setAuthServiceAccessTokenProvider } from "../generated/auth-service-client";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import {
  auth0TokenFailureDiagnostic,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";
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
): ApiTokenState {
  const dispatch = useAppDispatch();
  const error = useAppSelector(selectAuthTokenError);
  const isReady = useAppSelector(selectAuthTokenReady);

  useEffect(() => {
    let cancelled = false;

    if (!isAuthenticated) {
      setAccessTokenProvider(null);
      setAuthServiceAccessTokenProvider(null);
      setRegistryAccessTokenProvider(null);
      dispatch(authRuntimeReset());
      return;
    }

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
          setAccessTokenProvider(null);
          setAuthServiceAccessTokenProvider(null);
          setRegistryAccessTokenProvider(null);
          dispatch(
            authTokenAcquisitionFailed("Unable to acquire an API access token."),
          );
          return;
        }

        setAccessTokenProvider(provider);
        setAuthServiceAccessTokenProvider(provider);
        setRegistryAccessTokenProvider(provider);
        dispatch(authTokenAcquisitionSucceeded());
      } catch (error_) {
        setAccessTokenProvider(null);
        setAuthServiceAccessTokenProvider(null);
        setRegistryAccessTokenProvider(null);
        void reportAuth0TokenFailure(auth0TokenFailureDiagnostic(error_));
        if (cancelled) return;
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
    };
  }, [dispatch, getAccessTokenSilently, isAuthenticated]);

  return { error, isReady };
}
