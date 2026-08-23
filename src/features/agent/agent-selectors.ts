import type { RootState } from "../../app/store";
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
