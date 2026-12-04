import type { RootState } from "../../app/store";
import type { AgentConnectionStatus } from "./agent-types";
export const selectAgentRuntimeAvailable = (state: RootState): boolean =>
  state.agent.available;
export const selectAgentNeedsAttention = (state: RootState): boolean =>
  [
    "consent-required",
    "session-expired",
    "network-error",
    "unavailable",
  ].includes(state.agent.status);
export const selectAgentReconnectRequestId = (state: RootState): number =>
  state.agent.reconnectRequestId;
export const selectAgentStatus = (state: RootState): AgentConnectionStatus =>
  state.agent.status;
