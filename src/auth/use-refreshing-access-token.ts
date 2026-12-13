import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";
import { useEffect, useState } from "react";
import { diagnosticSessionGeneration } from "./auth0-diagnostic-attribution";
import { accessTokenOptions } from "./access-token-options/access-token-options";
import {
  auth0TokenFailureDiagnostic,
  type Auth0TokenFailureDiagnostic,
  clearAuth0TokenFailureSuppression,
  reportAuth0TokenFailure,
} from "./auth0-token-diagnostics";

const refreshIntervalMs = 10 * 60 * 1000;
const retryIntervalMs = 60_000;
// Doubles the wait per failed retry, then stops: 60 s, 120 s, ... about 31 min total.
const maxTokenRetries = 5;

type GetAccessToken = (options?: GetTokenSilentlyOptions) => Promise<string>;
type TokenResult =
  | { error: Error; token: null; diagnostic: Auth0TokenFailureDiagnostic }
  | { error: null; token: string };

export type TokenRetry = (failure: string | undefined) => boolean;

interface TokenState {
  error: Error | null;
  token: string | null;
}

export function useRefreshingAccessToken(
  enabled: boolean,
  getAccessTokenSilently: GetAccessToken,
  audience: string | undefined,
  scope?: string,
  userId?: string,
  retry?: TokenRetry,
): TokenState {
  const [state, setState] = useState<TokenState>({ error: null, token: null });

  useEffect(() => {
    const sessionGeneration = diagnosticSessionGeneration();
    let cancelled = false;
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    let retries = 0;

    const clearToken = (): void => {
      setState({ error: null, token: null });
    };
    const refreshToken = async (isRetry = false): Promise<void> => {
      const result = await requestAccessToken(
        getAccessTokenSilently,
        audience,
        scope,
      );
      if (cancelled) return;
      if (result.error) {
        void reportAuth0TokenFailure(
          result.diagnostic,
          "assistant",
          sessionGeneration,
        );
        // A failed retry keeps the first error, so consumers do not re-run.
        if (!isRetry) setState(result);
        if (retries < maxTokenRetries && retry?.(result.diagnostic.error)) {
          const delay = retryIntervalMs * 2 ** retries;
          retries += 1;
          refreshTimer = setTimeout(() => {
            void refreshToken(true);
          }, delay);
        }
        return;
      }
      retries = 0;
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
  }, [audience, enabled, getAccessTokenSilently, retry, scope, userId]);

  return state;
}

async function requestAccessToken(
  getAccessToken: GetAccessToken,
  audience: string | undefined,
  scope?: string,
): Promise<TokenResult> {
  try {
    const token = await getAccessToken(accessTokenOptions(audience, scope));
    return { error: null, token };
  } catch (error) {
    const diagnostic = auth0TokenFailureDiagnostic(error);
    return {
      error:
        error instanceof Error
          ? error
          : Object.assign(new Error("Access token acquisition failed"), {
              error: diagnostic.error,
            }),
      diagnostic,
      token: null,
    };
  }
}
