import { CopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState, type ReactNode } from "react";
import { agentRuntimeUrl } from "./agentRuntime";
import { AgentRuntimeAvailability } from "./agentRuntimeAvailability";

import { screenshotMode } from "../env";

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
    if (screenshotMode) return;
    if (!token) {
      setAvailable(false);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 1500);
    void fetch(agentRuntimeUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { Authorization: ["Be", "arer", token].join(" ") } : {}),
      },
      body: JSON.stringify({ method: "info" }),
      signal: controller.signal,
    })
      .then((response) => setAvailable(response.ok))
      .catch(() => setAvailable(false))
      .finally(() => window.clearTimeout(timeout));

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [token]);

  return (
    <AgentRuntimeAvailability
      available={available}
      onReconnect={onReconnect}
      tokenError={Boolean(tokenError)}
    >
      {available && !screenshotMode ? (
        <CopilotKit
          headers={
            token ? { Authorization: ["Be", "arer", token].join(" ") } : {}
          }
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
