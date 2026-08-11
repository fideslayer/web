import { CopilotKit } from "@copilotkit/react-core/v2";
import { useEffect, useState, type ReactNode } from "react";
import { agentRuntimeUrl } from "./agentRuntime";
import { AgentRuntimeAvailability } from "./agentRuntimeAvailability";

import { screenshotMode } from "../env";

type UnauthorizedAgentError = {
  message?: unknown;
  status?: unknown;
};

function isUnauthorizedAgentError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as UnauthorizedAgentError;
  return (
    candidate.status === 401 ||
    (typeof candidate.message === "string" &&
      candidate.message.includes("Auth Service rejected bearer token"))
  );
}

export function AgentRuntimeProvider({
  children,
  onSessionExpired,
  token,
}: {
  children: ReactNode;
  onSessionExpired: () => void;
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
      .then((response) => {
        if (response.status === 401) onSessionExpired();
        setAvailable(response.ok);
      })
      .catch(() => setAvailable(false))
      .finally(() => window.clearTimeout(timeout));

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [onSessionExpired, token]);

  return (
    <AgentRuntimeAvailability available={available}>
      {available && !screenshotMode ? (
        <CopilotKit
          headers={token ? { Authorization: `Bearer ${token}` } : {}}
          onError={({ error, context }) => {
            if (isUnauthorizedAgentError(error)) onSessionExpired();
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
