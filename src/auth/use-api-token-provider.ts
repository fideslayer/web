import { useEffect, useState } from "react";
import { setAccessTokenProvider } from "../api";
import { setAuthServiceAccessTokenProvider } from "../generated/auth-service-client";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import { accessTokenOptions } from "./access-token-options/access-token-options";
import {
  auth0TokenFailureDiagnostic,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";
import { auth0Config } from "./authConfig";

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
  const [state, setState] = useState<ApiTokenState>({
    error: null,
    isReady: false,
  });

  useEffect(() => {
    let cancelled = false;

    if (!isAuthenticated) {
      setState({ error: null, isReady: false });
      setAccessTokenProvider(null);
      setAuthServiceAccessTokenProvider(null);
      setRegistryAccessTokenProvider(null);
      return;
    }

    setState({ error: null, isReady: false });
    const provider = async () =>
      getAccessTokenSilently(accessTokenOptions(auth0Config?.audience));

    void (async () => {
      try {
        const token = await getAccessTokenSilently(
          accessTokenOptions(auth0Config?.audience),
        );
        if (cancelled) return;

        setAccessTokenProvider(provider);
        setAuthServiceAccessTokenProvider(provider);
        setRegistryAccessTokenProvider(provider);
        setState({ error: null, isReady: Boolean(token) });
      } catch (error_) {
        setAccessTokenProvider(null);
        setAuthServiceAccessTokenProvider(null);
        setRegistryAccessTokenProvider(null);
        void reportAuth0TokenFailure(auth0TokenFailureDiagnostic(error_));
        if (cancelled) return;
        setState({
          error:
            error_ instanceof Error
              ? error_.message
              : "Unable to acquire an API access token.",
          isReady: false,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [getAccessTokenSilently, isAuthenticated]);

  return state;
}
