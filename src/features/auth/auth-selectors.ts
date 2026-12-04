import type { RootState } from "../../app/store";

export const selectAuthRequiresSignIn = (state: RootState): boolean =>
  state.authRuntime.requiresSignIn;
export const selectAuthTokenError = (state: RootState): string | null =>
  state.authRuntime.tokenError;
export const selectAuthTokenReady = (state: RootState): boolean =>
  state.authRuntime.tokenStatus === "ready";
