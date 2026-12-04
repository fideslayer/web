import { configureStore } from "@reduxjs/toolkit";
import { authRuntimeReducer } from "../features/auth/auth-slice";
import { agentReducer } from "../features/agent/agent-slice";
import { systemNavigationReducer } from "../features/system-navigation/system-navigation-slice";

export const store = configureStore({
  reducer: {
    agent: agentReducer,
    authRuntime: authRuntimeReducer,
    systemNavigation: systemNavigationReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
