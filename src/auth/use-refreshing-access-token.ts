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
import { translate } from "../i18n";

const refreshIntervalMs = 10 * 60 * 1000;

type GetAccessToken = (options?: GetTokenSilentlyOptions) => Promise<string>;
type TokenResult =
  | { error: Error; token: null; diagnostic: Auth0TokenFailureDiagnostic }
  | { error: null; token: string };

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
): TokenState {
  const [state, setState] = useState<TokenState>({ error: null, token: null });

  useEffect(() => {
    const sessionGeneration = diagnosticSessionGeneration();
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
        void reportAuth0TokenFailure(
          result.diagnostic,
          "assistant",
          sessionGeneration,
        );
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
  }, [audience, enabled, getAccessTokenSilently, scope, userId]);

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
    return {
      error:
        error instanceof Error
          ? error
          : Object.assign(
              new Error(translate("app.auth.errorTokenAcquisition")),
              {
                error: auth0TokenFailureDiagnostic(error).error,
              },
            ),
      diagnostic: auth0TokenFailureDiagnostic(error),
      token: null,
    };
  }
}
