export type AuthTokenStatus = "idle" | "loading" | "ready" | "error";

export type AuthRuntimeState = {
  requiresSignIn: boolean;
  tokenError: string | null;
  tokenStatus: AuthTokenStatus;
};
