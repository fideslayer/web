import type { RootState } from "../../app/store";
import type { AgentConnectionStatus } from "./agent-types";
export const selectAgentRuntimeAvailable = (state: RootState): boolean =>
  state.agent.available;
export const selectAgentReconnectRequestId = (state: RootState): number =>
  state.agent.reconnectRequestId;
export const selectAgentStatus = (state: RootState): AgentConnectionStatus =>
  state.agent.status;
