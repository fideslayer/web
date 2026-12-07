import { AgentBrowserObservability } from "./AgentBrowserObservability";
import { AgentThreadSelection } from "./AgentThreadSelection";
import { useAuthSession } from "../auth/auth-session-context";
import { CopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState, type ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { agentTokenFailureFromError } from "../features/agent/agent-token-diagnostic";
import {
  agentConnectionStarted,
  agentDisconnected,
  agentRuntimeAvailable,
  agentRuntimeUnavailable,
  agentTokenAcquisitionFailed,
} from "../features/agent/agent-slice";
import {
  selectAgentReconnectRequestId,
  selectAgentRuntimeAvailable,
  selectAgentStatus,
} from "../features/agent/agent-selectors";
import { screenshotMode } from "../env";
import { agentRuntimeUrl } from "./agentRuntime";
import { agentRuntimeHeaders, probeAgentRuntime } from "./agentRuntimeClient";

const AGENT_REPROBE_INTERVAL_MS = 60_000;

export function AgentRuntimeProvider({
  children,
  token,
  tokenError,
}: {
  children: ReactNode;
  token: string | null;
  tokenError: Error | null;
}) {
  const dispatch = useAppDispatch();
  const userId = useAuthSession()?.userId;
  const available = useAppSelector(selectAgentRuntimeAvailable);
  const status = useAppSelector(selectAgentStatus);
  const reconnectRequestId = useAppSelector(selectAgentReconnectRequestId);
  const [probeTick, setProbeTick] = useState(0);

  useEffect(() => {
    let isActive = true;

    if (screenshotMode) {
      dispatch(agentRuntimeAvailable());
      return;
    }
    if (tokenError) {
      dispatch(
        agentTokenAcquisitionFailed({
          failure: agentTokenFailureFromError(tokenError),
        }),
      );
      return;
    }
    if (!token) {
      dispatch(agentDisconnected());
      return () => {
        isActive = false;
      };
    }

    dispatch(agentConnectionStarted());
    const controller = new AbortController();
    const timeout = globalThis.setTimeout(() => {
      controller.abort();
    }, 1500);
    void probeAgentRuntime({
      runtimeUrl: agentRuntimeUrl,
      signal: controller.signal,
      token,
    })
      .then((isAvailable) => {
        if (!isActive) return;
        dispatch(
          isAvailable ? agentRuntimeAvailable() : agentRuntimeUnavailable(),
        );
      })
      .finally(() => {
        globalThis.clearTimeout(timeout);
      });

    return () => {
      isActive = false;
      controller.abort();
      globalThis.clearTimeout(timeout);
    };
  }, [dispatch, probeTick, reconnectRequestId, token, tokenError]);

  // The agent is hidden while the runtime is down, so no Reconnect button is
  // visible: probe again on a timer so the agent appears once the runtime is
  // up. A local tick, not the global reconnect counter, which starts an Auth0
  // redirect.
  useEffect(() => {
    if (status !== "unavailable" || screenshotMode) return;
    const timer = globalThis.setInterval(() => {
      setProbeTick((tick) => tick + 1);
    }, AGENT_REPROBE_INTERVAL_MS);
    return () => {
      globalThis.clearInterval(timer);
    };
  }, [status]);

  const connected = available && !screenshotMode && token;
  return connected ? (
    <CopilotKit
      key={userId}
      enableInspector={false}
      showDevConsole={false}
      headers={agentRuntimeHeaders(token)}
      onError={() => {
        dispatch(agentRuntimeUnavailable());
      }}
      runtimeUrl={agentRuntimeUrl}
    >
      <AgentThreadSelection userId={userId}>
        <AgentBrowserObservability />
        {children}
      </AgentThreadSelection>
    </CopilotKit>
  ) : (
    children
  );
}
