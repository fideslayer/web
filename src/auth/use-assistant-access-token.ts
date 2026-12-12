import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";
import { assistantAuthorizationScope } from "./authConfig";
import { agentTokenFailureFromError } from "../features/agent/agent-token-diagnostic";
import { statusForTokenFailure } from "../features/agent/agent-token-failure";
import {
  useRefreshingAccessToken,
  type TokenRetry,
} from "./use-refreshing-access-token";

type GetAccessToken = (options?: GetTokenSilentlyOptions) => Promise<string>;

const AGENT_TOKEN_RETRY_MS = 60_000;

// Quiet retry for the two states the user cannot fix with a click. It never
// raises the reconnect counter, which starts an Auth0 redirect.
export const assistantTokenRetry: TokenRetry = {
  delayMs: AGENT_TOKEN_RETRY_MS,
  when: (error) => {
    const status = statusForTokenFailure(agentTokenFailureFromError(error));
    return status === "session-expired" || status === "network-error";
  },
};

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
    assistantTokenRetry,
  );
}
