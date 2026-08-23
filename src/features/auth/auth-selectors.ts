import type { RootState } from "../../app/store";
import type { AuthRuntimeState } from "./auth-types";

export const selectAuthRuntime = (state: RootState): AuthRuntimeState =>
  state.authRuntime;
export const selectAuthRequiresSignIn = (state: RootState): boolean =>
  state.authRuntime.requiresSignIn;
export const selectAuthTokenError = (state: RootState): string | null =>
  state.authRuntime.tokenError;
export const selectAuthTokenReady = (state: RootState): boolean =>
  state.authRuntime.tokenStatus === "ready";
