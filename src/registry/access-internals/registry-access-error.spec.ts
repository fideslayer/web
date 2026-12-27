import { describe, expect, it } from "vitest";
import {
  RegistryAccessError,
  registryAccessMessage,
} from "./registry-access-error";

describe("registry access errors", () => {
  it("keeps the code on the error and the fixed message for it", () => {
    const error = new RegistryAccessError("token-lifetime-invalid");

    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe("token-lifetime-invalid");
    expect(error.name).toBe("RegistryAccessError");
    expect(registryAccessMessage(error)).toBe(
      "Registry access was issued with an invalid lifetime.",
    );
  });

  it("maps the sign-in-required and no-workspace codes to their messages", () => {
    expect(
      registryAccessMessage(new RegistryAccessError("sign-in-required")),
    ).toBe("Sign in to use this workspace.");
    expect(registryAccessMessage(new RegistryAccessError("no-workspace"))).toBe(
      "Select a workspace before using its registry.",
    );
  });

  it("gives other errors one generic message without their text", () => {
    expect(registryAccessMessage(new Error("https://leak.example/token"))).toBe(
      "The registry is unavailable. Try again.",
    );
  });
});
