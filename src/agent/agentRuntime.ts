import { clientEnv } from "../env";

// temporarily disabled by owner 2026-12-16
export const userFacingAgentEnabled = false;

export const agentRuntimeUrl =
  clientEnv.VITE_AGENT_RUNTIME_URL || "/api/copilotkit";
