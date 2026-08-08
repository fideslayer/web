import { CopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState, type ReactNode } from "react";
import { agentRuntimeUrl } from "./agentRuntime";
import { AgentRuntimeAvailability } from "./agentRuntimeAvailability";

const screenshotMode = import.meta.env.VITE_SCREENSHOT_MODE === "true";

export function AgentRuntimeProvider({
  children,
  token,
}: {
  children: ReactNode;
  token: string | null;
}) {
  const [available, setAvailable] = useState(screenshotMode);

  useEffect(() => {
    if (screenshotMode) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 1500);
    void fetch(agentRuntimeUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { Authorization: ["Bearer", token].join(" ") } : {}),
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
    <AgentRuntimeAvailability available={available}>
      {available ? (
        <CopilotKit
          headers={token ? { Authorization: `Bearer ${token}` } : {}}
          onError={({ error, context }) => {
            console.error("[fideslayer-agent-runtime]", error, context);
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
