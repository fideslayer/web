import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useAuthSession } from "../auth/session/auth-session-context";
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
import { SpanStatusCode, trace } from "@opentelemetry/api";
import { bestEffort } from "./browser-telemetry";
import { probeAgentRuntime } from "./runtime-client/agentRuntimeClient";
import { agentRuntimeUrl, userFacingAgentEnabled } from "./agentRuntime";
import type { CopilotRuntime as CopilotRuntimeComponent } from "./CopilotRuntime";

// Load the runtime chunk before `available` turns true. Consumers render agent UI on `available`.
const loadCopilotRuntime = async () =>
  (await import("./CopilotRuntime")).CopilotRuntime;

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
  const [CopilotRuntime, setCopilotRuntime] = useState<
    typeof CopilotRuntimeComponent | null
  >(null);

  useEffect(() => {
    let isActive = true;

    if (!userFacingAgentEnabled) return;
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
      .then(async (isAvailable) => {
        if (!isActive) return;
        if (isAvailable) {
          const Loaded = await loadCopilotRuntime();
          if (!isActive) return;
          // Commit the runtime first: the store update below renders synchronously.
          flushSync(() => setCopilotRuntime(() => Loaded));
        }
        dispatch(
          isAvailable ? agentRuntimeAvailable() : agentRuntimeUnavailable(),
        );
      })
      .catch((error: unknown) => {
        console.error("Agent runtime failed to load", error);
        bestEffort(() => {
          const span = trace
            .getTracer("fideslayer-agent-runtime")
            .startSpan("agent.runtime.load_failed", {
              attributes: { "agent.runtime.module": "./CopilotRuntime" },
            });
          span.recordException(error instanceof Error ? error : String(error));
          span.setStatus({ code: SpanStatusCode.ERROR });
          span.end();
        });
        if (isActive) dispatch(agentRuntimeUnavailable());
      })
      .finally(() => {
        globalThis.clearTimeout(timeout);
      });

    return () => {
      isActive = false;
      controller.abort();
      globalThis.clearTimeout(timeout);
      // A remount must not render agent UI on an `available` left true by the last mount.
      dispatch(agentConnectionStarted());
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
  return connected && CopilotRuntime ? (
    <CopilotRuntime
      onError={() => {
        dispatch(agentRuntimeUnavailable());
      }}
      token={token}
      userId={userId}
    >
      {children}
    </CopilotRuntime>
  ) : (
    children
  );
}
