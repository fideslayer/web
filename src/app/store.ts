import { configureStore } from "@reduxjs/toolkit";
import { agentReducer } from "../features/agent/agent-slice";

export const store = configureStore({
  reducer: {
    agent: agentReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
