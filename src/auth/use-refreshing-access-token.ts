import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";
import { useEffect, useState } from "react";
import { setAccessTokenProvider } from "../api";
import { accessTokenOptions } from "./access-token-options/access-token-options";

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
      setAccessTokenProvider(null);
    };
    const refreshToken = async (): Promise<void> => {
      const result = await requestAccessToken(
        getAccessTokenSilently,
        audience,
        scope,
      );
      if (cancelled) return;
      if (result.error) {
        setAccessTokenProvider(null);
        setState(result);
        return;
      }
      setState(result);
      setAccessTokenProvider(async () =>
        getAccessTokenSilently(accessTokenOptions(audience, scope)),
      );
      refreshTimer = setTimeout(() => {
        void refreshToken();
      }, refreshIntervalMs);
    };

    if (enabled) void refreshToken();
    else clearToken();

    return (): void => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
      setAccessTokenProvider(null);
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
    return {
      error: null,
      token: await getAccessToken(accessTokenOptions(audience, scope)),
    };
  } catch (error) {
    return {
      error:
        error instanceof Error
          ? error
          : new Error("Access token acquisition failed"),
      token: null,
    };
  }
}
