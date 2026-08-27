import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { statusForTokenFailure } from "./agent-token-failure";
import type { AgentState, AgentTokenFailure } from "./agent-types";

export const agentInitialState: AgentState = {
  available: false,
  reconnectRequestId: 0,
  status: "disconnected",
};

const agentSlice = createSlice({
  name: "agent",
  initialState: agentInitialState,
  reducers: {
    agentReconnectRequested: (state) => {
      state.reconnectRequestId += 1;
      state.available = false;
      state.status = "connecting";
    },
    agentConnectionStarted: (state) => {
      state.available = false;
      state.status = "connecting";
    },
    agentDisconnected: (state) => {
      state.available = false;
      state.status = "disconnected";
    },
    agentRuntimeAvailable: (state) => {
      state.available = true;
      state.status = "connected";
    },
    agentRuntimeUnavailable: (state) => {
      state.available = false;
      state.status = "unavailable";
    },
    agentTokenAcquisitionFailed: (
      state,
      action: PayloadAction<{ failure: AgentTokenFailure }>,
    ) => {
      state.available = false;
      state.status = statusForTokenFailure(action.payload.failure);
    },
  },
});

export const {
  agentConnectionStarted,
  agentDisconnected,
  agentReconnectRequested,
  agentRuntimeAvailable,
  agentRuntimeUnavailable,
  agentTokenAcquisitionFailed,
} = agentSlice.actions;

export const agentReducer = agentSlice.reducer;
