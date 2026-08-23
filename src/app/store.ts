import { configureStore } from "@reduxjs/toolkit";
import { authRuntimeReducer } from "../features/auth/auth-slice";
import { agentReducer } from "../features/agent/agent-slice";

export const store = configureStore({
  reducer: {
    agent: agentReducer,
    authRuntime: authRuntimeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
