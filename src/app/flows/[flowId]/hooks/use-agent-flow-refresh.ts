import { useAgent, useCopilotKit } from "@copilotkit/react-core/v2";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

/** Agent writes bypass the editor mutation. Always read Registry, never cache tool output. */
export function useAgentFlowRefresh(flowId: string) {
  const { agent, isReady } = useAgent({ agentId: "default" });
  const { copilotkit } = useCopilotKit();
  const queryClient = useQueryClient();
  useEffect(() => {
    const subscriptions = new Map<typeof agent, () => void>();
    const attach = (runningAgent: typeof agent) => {
      if (subscriptions.has(runningAgent)) return;
      const subscription = runningAgent.subscribe({
        onRunFinalized: async () => {
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["flows"], exact: true }),
            queryClient.invalidateQueries({
              queryKey: ["flows", flowId],
              exact: true,
            }),
          ]);
        },
      });
      subscriptions.set(runningAgent, () => subscription.unsubscribe());
    };
    if (isReady) attach(agent);
    // Chat and approval resumes can run on SDK-owned per-thread clones.
    const subscription = copilotkit.subscribe({
      onAgentRunStarted: ({ agent: runningAgent }) => attach(runningAgent),
    });
    return () => {
      subscription.unsubscribe();
      for (const unsubscribe of subscriptions.values()) unsubscribe();
    };
  }, [agent, isReady, copilotkit, flowId, queryClient]);
}
