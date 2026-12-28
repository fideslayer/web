import type { AuthTokenOptions } from "../session/auth-session-types";
import { assistantAuthorizationScope } from "../config/authConfig";
import { useRefreshingAccessToken } from "../use-refreshing-access-token";

type GetAccessToken = (options?: AuthTokenOptions) => Promise<string>;

export function useAssistantAccessToken(
  enabled: boolean,
  getAccessTokenSilently: GetAccessToken,
  audience: string | undefined,
  userId: string | undefined,
) {
  return useRefreshingAccessToken(
    enabled,
    getAccessTokenSilently,
    audience,
    assistantAuthorizationScope,
    userId,
  );
}
