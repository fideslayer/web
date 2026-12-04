import { useAgent, useCopilotKit } from "@copilotkit/react-core/v2";
import { useEffect } from "react";
import { clientEnv } from "../env";
import { subscribeBrowserObservability } from "./browser-observability";
import { bestEffort } from "./browser-telemetry";

/** Mounted inside CopilotKit; never changes the agent or its messages. */
export function AgentBrowserObservability() {
  return clientEnv.VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT ? (
    <SubscribedAgentBrowserObservability />
  ) : null;
}

function SubscribedAgentBrowserObservability() {
  const { agent, isReady } = useAgent({ agentId: "default" });
  const { copilotkit } = useCopilotKit();
  useEffect(() => {
    const observed = new Map<typeof agent, () => void>();
    const attach = (runningAgent: typeof agent) =>
      bestEffort(() => {
        if (runningAgent.agentId !== "default" || observed.has(runningAgent))
          return;
        if (observed.size >= 4) {
          const oldest = observed.keys().next().value;
          if (oldest) {
            observed.get(oldest)?.();
            observed.delete(oldest);
          }
        }
        observed.set(runningAgent, subscribeBrowserObservability(runningAgent));
      });
    if (isReady) attach(agent);
    // Runtime thread clones need their own subscription; SDK clones need not copy subscribers.
    let unsubscribe: (() => void) | undefined;
    bestEffort(() => {
      unsubscribe = copilotkit.subscribe({
        onAgentRunStarted: ({ agent: runningAgent }) => attach(runningAgent),
      }).unsubscribe;
    });
    return () => {
      bestEffort(() => unsubscribe?.());
      for (const dispose of observed.values()) bestEffort(dispose);
      observed.clear();
    };
  }, [agent, isReady, copilotkit]);
  return null;
}
