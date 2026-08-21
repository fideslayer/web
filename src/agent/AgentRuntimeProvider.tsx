import { CopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState, type ReactNode } from "react";
import { screenshotMode } from "../env";
import { agentRuntimeUrl } from "./agentRuntime";
import { agentRuntimeHeaders, probeAgentRuntime } from "./agentRuntimeClient";
import { AgentRuntimeAvailability } from "./agentRuntimeAvailability";

export function AgentRuntimeProvider({
  children,
  onReconnect,
  token,
  tokenError,
}: {
  children: ReactNode;
  onReconnect: () => void;
  token: string | null;
  tokenError: Error | null;
}) {
  const [available, setAvailable] = useState(screenshotMode);

  useEffect(() => {
    let isActive = true;

    if (screenshotMode) return;
    if (!token) {
      setAvailable(false);
      return () => {
        isActive = false;
      };
    }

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
        if (isActive) setAvailable(isAvailable);
      })
      .finally(() => {
        globalThis.clearTimeout(timeout);
      });

    return () => {
      isActive = false;
      controller.abort();
      globalThis.clearTimeout(timeout);
    };
  }, [token]);

  return (
    <AgentRuntimeAvailability
      available={available}
      onReconnect={onReconnect}
      tokenError={Boolean(tokenError)}
    >
      {available && !screenshotMode && token ? (
        <CopilotKit
          headers={agentRuntimeHeaders(token)}
          onError={() => {
            setAvailable(false);
          }}
          runtimeUrl={agentRuntimeUrl}
        >
          {children}
        </CopilotKit>
      ) : (
        children
      )}
    </AgentRuntimeAvailability>
  );
}
