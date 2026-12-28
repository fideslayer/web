import type { AuthLoginOptions } from "../session/auth-session-types";
import { useEffect, useRef, useState } from "react";
import {
  assistantDenialError,
  claimAssistantBootstrap,
} from "./assistant-bootstrap";
import { userFacingAgentEnabled } from "../../agent/agentRuntime";
import { clearAuth0TokenFailureSuppression } from "../diagnostics/auth0-token-diagnostics";
import {
  assistantAuthorizationScope,
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
  authProviderKind,
} from "../config/authConfig";

type Authorization = {
  enabled: boolean;
  error: Error | null;
  userId: string | undefined;
  reconnectRequestId: number;
  returnTo: string;
  loginWithRedirect: (options?: AuthLoginOptions) => Promise<void>;
};

export function useAssistantAuthorization(options: Authorization) {
  const {
    enabled,
    error,
    userId,
    reconnectRequestId,
    returnTo,
    loginWithRedirect,
  } = options;
  const handledReconnect = useRef(reconnectRequestId);
  const redirectPending = useRef(false);
  const [redirectError, setRedirectError] = useState<Error | null>(null);
  useEffect(() => {
    // Assistant consent is an Auth0 second audience. OIDC uses one token for both.
    if (
      !userFacingAgentEnabled ||
      !enabled ||
      redirectPending.current ||
      authProviderKind !== "auth0"
    ) {
      return;
    }
    const manual = reconnectRequestId > handledReconnect.current;
    if (
      !claimAssistantBootstrap(
        error,
        userId,
        auth0Config?.agentMcpAudience,
        manual,
      ) &&
      !manual
    )
      return;
    handledReconnect.current = reconnectRequestId;
    redirectPending.current = true;
    setRedirectError(null);
    clearAuth0TokenFailureSuppression();
    void Promise.resolve()
      .then(() =>
        loginWithRedirect({
          appState: { returnTo, assistantAuthorization: true },
          authorizationParams: {
            audience: auth0Config?.agentMcpAudience,
            redirect_uri: auth0RedirectUri,
            scope: `${auth0AuthorizationScope} ${assistantAuthorizationScope}`,
          },
        }),
      )
      .catch(() => {
        redirectPending.current = false;
        setRedirectError(new Error("Assistant authorization failed"));
      });
  }, [enabled, error, userId, reconnectRequestId, returnTo, loginWithRedirect]);
  return error
    ? (redirectError ??
        assistantDenialError(userId, auth0Config?.agentMcpAudience))
    : null;
}
