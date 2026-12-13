import { describe, expect, it } from "vitest";
import {
  authRuntimeReset,
  authSignInRequired,
  authTokenAcquisitionFailed,
  authTokenAcquisitionStarted,
  authTokenAcquisitionSucceeded,
  authRuntimeReducer,
} from "./auth-slice";

describe("auth runtime reducer", () => {
  it("tracks token acquisition transitions", () => {
    const loading = authRuntimeReducer(undefined, authTokenAcquisitionStarted());
    expect(loading).toEqual({
      requiresSignIn: false,
      tokenError: null,
      tokenStatus: "loading",
    });

    const ready = authRuntimeReducer(
      loading,
      authTokenAcquisitionSucceeded(),
    );
    expect(ready).toEqual({
      requiresSignIn: false,
      tokenError: null,
      tokenStatus: "ready",
    });
  });

  it("stores recoverable token failures and sign-in requirements", () => {
    const failed = authRuntimeReducer(
      undefined,
      authTokenAcquisitionFailed("consent_required"),
    );
    expect(failed).toEqual({
      requiresSignIn: false,
      tokenError: "consent_required",
      tokenStatus: "error",
    });

    const signInRequired = authRuntimeReducer(
      failed,
      authSignInRequired(),
    );
    expect(signInRequired).toEqual({
      requiresSignIn: true,
      tokenError: null,
      tokenStatus: "idle",
    });
  });

  it("clears runtime state on reset", () => {
    expect(
      authRuntimeReducer(
        {
          requiresSignIn: true,
          tokenError: "expired",
          tokenStatus: "error",
        },
        authRuntimeReset(),
      ),
    ).toEqual({
      requiresSignIn: false,
      tokenError: null,
      tokenStatus: "idle",
    });
  });
});
