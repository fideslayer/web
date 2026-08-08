import { useEffect, useState } from "react";
import { setAccessTokenProvider } from "../api";

const refreshIntervalMs = 10 * 60 * 1000;

type GetAccessToken = () => Promise<string>;
type TokenResult =
  | { error: Error; token: null }
  | { error: null; token: string };

interface TokenState {
  error: Error | null;
  token: string | null;
}

export function useRefreshingAccessToken(
  enabled: boolean,
  getAccessTokenSilently: GetAccessToken,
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
      const result = await requestAccessToken(getAccessTokenSilently);
      if (cancelled) return;
      if (result.error) {
        setAccessTokenProvider(null);
        setState(result);
        return;
      }
      setState(result);
      setAccessTokenProvider(getAccessTokenSilently);
      refreshTimer = setTimeout(() => { void refreshToken(); }, refreshIntervalMs);
    };

    if (enabled) void refreshToken();
    else clearToken();

    return (): void => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
      setAccessTokenProvider(null);
    };
  }, [enabled, getAccessTokenSilently]);

  return state;
}

async function requestAccessToken(getAccessToken: GetAccessToken): Promise<TokenResult> {
  try {
    return { error: null, token: await getAccessToken() };
  } catch (error) {
    return {
      error: error instanceof Error ? error : new Error("Access token acquisition failed"),
      token: null,
    };
  }
}
