import {
  useAgent,
  useCopilotKit,
  UseAgentUpdate,
} from "@copilotkit/react-core/v2";
import { FourActionsBlock } from "./FourActionsBlock";

/**
 * Choosing an action sends its label as the user's next message, exactly as if
 * typed, so the agent that placed the block receives the choice in context.
 */
export function FourActions({
  labels,
}: {
  labels: readonly [string, string, string, string];
}) {
  const { agent, isReady } = useAgent({
    agentId: "default",
    updates: [UseAgentUpdate.OnRunStatusChanged],
  });
  const { copilotkit } = useCopilotKit();
  const busy =
    !isReady || agent.isRunning || agent.pendingInterrupts.length > 0;
  return (
    <FourActionsBlock
      labels={labels}
      disabled={busy}
      onAction={(label) => {
        if (busy) return;
        agent.addMessage({
          id: crypto.randomUUID(),
          role: "user",
          content: label,
        });
        // Run failures surface in the conversation, which owns run errors.
        copilotkit.runAgent({ agent }).catch(() => undefined);
      }}
    />
  );
}
