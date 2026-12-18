import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";
import { assistantAuthorizationScope } from "../authConfig";
import { useRefreshingAccessToken } from "../use-refreshing-access-token";

type GetAccessToken = (options?: GetTokenSilentlyOptions) => Promise<string>;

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
