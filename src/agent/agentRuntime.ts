const runtimeEnv = import.meta.env as unknown as {
  VITE_AGENT_RUNTIME_URL?: string;
};

export const agentRuntimeUrl =
  runtimeEnv.VITE_AGENT_RUNTIME_URL?.trim() || "/api/copilotkit";
