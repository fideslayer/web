import { describe, expect, it } from "vitest";
import { parseClientEnv } from "./env.schema";

describe("parseClientEnv", () => {
  it("accepts an Auth0 configuration without the bypass flag", () => {
    const result = parseClientEnv({
      VITE_AUTH0_AUDIENCE: "https://api.example.com",
      VITE_AGENT_MCP_AUDIENCE: "https://mcp.example.com",
      VITE_AUTH0_CLIENT_ID: "client-id",
      VITE_AUTH0_DOMAIN: "example.auth0.com",
    });

    expect(result.success).toBe(true);
  });

  it("requires Auth0 configuration when authentication bypass is disabled", () => {
    const result = parseClientEnv({ VITE_DEV_AUTH_BYPASS: "false" });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join("."))).toEqual([
        "VITE_AGENT_MCP_AUDIENCE",
        "VITE_AUTH0_AUDIENCE",
        "VITE_AUTH0_CLIENT_ID",
        "VITE_AUTH0_DOMAIN",
      ]);
    }
  });

  it("accepts an empty Auth0 configuration when development authentication bypass is enabled", () => {
    const result = parseClientEnv({ VITE_DEV_AUTH_BYPASS: "true" });

    expect(result.success).toBe(true);
  });
});
