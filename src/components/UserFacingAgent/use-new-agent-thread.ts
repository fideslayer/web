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
    configuration.startNewThread();
  }
  return {
    startNewThread,
    disabled: !isReady || agent.isRunning,
    threadId: configuration?.threadId,
  };
}
