import { clientEnv } from "../env";

export const agentRuntimeUrl =
  clientEnv.VITE_AGENT_RUNTIME_URL || "/api/copilotkit";
