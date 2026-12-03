import type { RedirectLoginOptions } from "@auth0/auth0-react";
import { useEffect, useRef, useState } from "react";
import {
  assistantDenialError,
  claimAssistantBootstrap,
} from "./assistant-bootstrap";
import { clearAuth0TokenFailureSuppression } from "./auth0-token-diagnostics";
import {
  assistantAuthorizationScope,
  auth0AuthorizationScope,
  auth0Config,
  auth0RedirectUri,
} from "./authConfig";
import { translate } from "../i18n";

type Authorization = {
  enabled: boolean;
  error: Error | null;
  userId: string | undefined;
  reconnectRequestId: number;
  returnTo: string;
  loginWithRedirect: (options?: RedirectLoginOptions) => Promise<void>;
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
    if (!enabled || redirectPending.current) return;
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
        setRedirectError(new Error(translate("agent.auth.errorFailed")));
      });
  }, [enabled, error, userId, reconnectRequestId, returnTo, loginWithRedirect]);
  return error
    ? (redirectError ??
        assistantDenialError(userId, auth0Config?.agentMcpAudience))
    : null;
}
