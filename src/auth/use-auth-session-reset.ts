import { useCallback } from "react";
import { setAccessTokenProvider } from "../api";
import { useAppDispatch } from "../app/hooks";
import { queryClient } from "../app/queries/queryClient";
import { agentDisconnected } from "../features/agent/agent-slice";
import { authRuntimeReset } from "../features/auth/auth-slice";
import { setAuthServiceAccessTokenProvider } from "../generated/auth-service-client";
import { setRegistryAccessTokenProvider } from "../generated/registry-client";
import { setRegistryWorkspaceUnavailable } from "../registry/registry-workspace-wait";
import { resetProductAnalytics } from "../product-analytics/product-analytics";
import { setDiagnosticAccessTokenProvider } from "./diagnostics/auth0-diagnostic-attribution";
import { clearAuth0TokenFailureSuppression } from "./diagnostics/auth0-token-diagnostics";

/**
 * Clears the agent, auth, token, query cache and analytics state of a session.
 * @returns A stable callback that clears the session.
 */
export function useAuthSessionReset(): () => void {
  const dispatch = useAppDispatch();
  return useCallback(() => {
    dispatch(agentDisconnected());
    dispatch(authRuntimeReset());
    setDiagnosticAccessTokenProvider(null);
    setAccessTokenProvider(null);
    setAuthServiceAccessTokenProvider(null);
    setRegistryAccessTokenProvider(null);
    setRegistryWorkspaceUnavailable(true);
    queryClient.clear();
    clearAuth0TokenFailureSuppression();
    resetProductAnalytics();
  }, [dispatch]);
}
