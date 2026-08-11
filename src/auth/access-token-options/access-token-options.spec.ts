import { describe, expect, it } from "vitest";
import { accessTokenOptions } from "./access-token-options";

describe("accessTokenOptions", () => {
  it("requests a scoped MCP token for the configured audience", () => {
    expect(
      accessTokenOptions("http://127.0.0.1:8080/mcp", "fideslayer:read"),
    ).toEqual({
      authorizationParams: {
        audience: "http://127.0.0.1:8080/mcp",
        scope: "fideslayer:read",
      },
    });
  });
});
