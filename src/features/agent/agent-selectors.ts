import type { RootState } from "../../app/store";
import type { AgentConnectionStatus, AgentState } from "./agent-types";

export const selectAgentState = (state: RootState): AgentState => state.agent;
export const selectAgentRuntimeAvailable = (state: RootState): boolean =>
  state.agent.available;
export const selectAgentConnectionStatus = (
  state: RootState,
): AgentConnectionStatus => state.agent.status;
export const selectAgentNeedsAttention = (state: RootState): boolean =>
  [
    "consent-required",
    "session-expired",
    "network-error",
    "unavailable",
  ].includes(state.agent.status);
export const selectAgentReconnectRequestId = (state: RootState): number =>
  state.agent.reconnectRequestId;
