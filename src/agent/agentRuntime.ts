const runtimeEnv = import.meta.env as unknown as {
  VITE_AGENT_RUNTIME_URL?: string;
  VITE_AGENT_RUNTIME_ORIGIN?: string;
};

export const agentRuntimeUrl = runtimeEnv.VITE_AGENT_RUNTIME_URL?.trim() || "/api/copilotkit";

export const agentRuntimeOrigin =
  runtimeEnv.VITE_AGENT_RUNTIME_ORIGIN?.trim() || "http://127.0.0.1:8799";
