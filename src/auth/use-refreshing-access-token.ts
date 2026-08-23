import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";
import { useEffect, useState } from "react";
import { accessTokenOptions } from "./access-token-options/access-token-options";
import {
  auth0TokenFailureDiagnostic,
  clearAuth0TokenFailureSuppression,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";

const refreshIntervalMs = 10 * 60 * 1000;

type GetAccessToken = (options?: GetTokenSilentlyOptions) => Promise<string>;
type TokenResult =
  { error: Error; token: null } | { error: null; token: string };

interface TokenState {
  error: Error | null;
  token: string | null;
}

export function useRefreshingAccessToken(
  enabled: boolean,
  getAccessTokenSilently: GetAccessToken,
  audience: string | undefined,
  scope?: string,
): TokenState {
  const [state, setState] = useState<TokenState>({ error: null, token: null });

  useEffect(() => {
    let cancelled = false;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;

    const clearToken = (): void => {
      setState({ error: null, token: null });
    };
    const refreshToken = async (): Promise<void> => {
      const result = await requestAccessToken(
        getAccessTokenSilently,
        audience,
        scope,
      );
      if (cancelled) return;
      if (result.error) {
        setState(result);
        return;
      }
      clearAuth0TokenFailureSuppression();
      setState(result);
      refreshTimer = setTimeout(() => {
        void refreshToken();
      }, refreshIntervalMs);
    };

    if (enabled) void refreshToken();
    else clearToken();

    return (): void => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
    };
  }, [audience, enabled, getAccessTokenSilently, scope]);

  return state;
}

async function requestAccessToken(
  getAccessToken: GetAccessToken,
  audience: string | undefined,
  scope?: string,
): Promise<TokenResult> {
  try {
    const token = await getAccessToken(accessTokenOptions(audience, scope));
    clearAuth0TokenFailureSuppression();
    return { error: null, token };
  } catch (error) {
    void reportAuth0TokenFailure(auth0TokenFailureDiagnostic(error));
    return {
      error:
        error instanceof Error
          ? error
          : new Error("Access token acquisition failed"),
      token: null,
    };
  }
}
