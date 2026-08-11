import { describe, expect, it } from "vitest";
import { accessTokenOptions } from "./access-token-options";

describe("accessTokenOptions", () => {
  it("requests the configured API audience for silent tokens", () => {
    expect(accessTokenOptions("https://registry.fideslayer.com")).toEqual({
      authorizationParams: { audience: "https://registry.fideslayer.com" },
    });
  });
});
