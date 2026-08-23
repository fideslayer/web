import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthRuntimeState } from "./auth-types";

const initialState: AuthRuntimeState = {
  requiresSignIn: false,
  tokenError: null,
  tokenStatus: "idle",
};

const authSlice = createSlice({
  name: "authRuntime",
  initialState,
  reducers: {
    authRuntimeReset: () => initialState,
    authSignInRequired: (state) => {
      state.requiresSignIn = true;
      state.tokenError = null;
      state.tokenStatus = "idle";
    },
    authTokenAcquisitionStarted: (state) => {
      state.requiresSignIn = false;
      state.tokenError = null;
      state.tokenStatus = "loading";
    },
    authTokenAcquisitionSucceeded: (state) => {
      state.requiresSignIn = false;
      state.tokenError = null;
      state.tokenStatus = "ready";
    },
    authTokenAcquisitionFailed: (state, action: PayloadAction<string>) => {
      state.tokenError = action.payload;
      state.tokenStatus = "error";
    },
  },
});

export const {
  authRuntimeReset,
  authSignInRequired,
  authTokenAcquisitionFailed,
  authTokenAcquisitionStarted,
  authTokenAcquisitionSucceeded,
} = authSlice.actions;
export const authRuntimeReducer = authSlice.reducer;
