import type { GetTokenSilentlyOptions } from "@auth0/auth0-react";
import { assistantAuthorizationScope } from "./authConfig";
import { auth0TokenFailureDiagnostic } from "./auth0-token-diagnostics";
import {
  useRefreshingAccessToken,
  type TokenRetry,
} from "./use-refreshing-access-token";

type GetAccessToken = (options?: GetTokenSilentlyOptions) => Promise<string>;

// Failures that map to the session-expired and network-error agent states in
// features/agent/agent-token-failure.ts. Kept local so this auth module does not
// pull the agent feature into its chunk. The retry is quiet: it never raises the
// reconnect counter, which starts an Auth0 redirect.
const retryableFailure =
  /^(?:interaction_required|invalid_grant|login_required|network_error|timeout)$/u;

export const assistantTokenRetry: TokenRetry = (error) =>
  retryableFailure.test(auth0TokenFailureDiagnostic(error).error ?? "");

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
