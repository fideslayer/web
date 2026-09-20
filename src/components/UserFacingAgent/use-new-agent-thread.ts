import {
  useAgent,
  useCopilotChatConfiguration,
} from "@copilotkit/react-core/v2";

export function useNewAgentThread() {
  const { agent, isReady } = useAgent({ agentId: "default" });
  const configuration = useCopilotChatConfiguration();
  function startNewThread() {
    // Recheck the live SDK flag: a run can start before React paints disabled.
    if (!isReady || agent.isRunning || !configuration) return;
    // Reset transient client context only. Persisted history stays in the runtime.
    agent.setState({});
    // AG-UI keeps pending interrupts on the agent instance. They belong to the
    // old server thread; do not cancel/approve them or carry them into the new one.
    agent.pendingInterrupts = [];
    configuration.startNewThread();
  }
  return {
    startNewThread,
    disabled: !isReady || agent.isRunning,
    threadId: configuration?.threadId,
  };
}
