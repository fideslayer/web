import { describe, expect, it } from "vitest";
import { normalizeClientEnv, parseClientEnv } from "../env.schema";

describe("blank client env values", () => {
  it("treats a blank optional traces endpoint as unset without throwing", () => {
    const raw = {
      VITE_AUTH0_AUDIENCE: "https://api.example.com",
      VITE_AUTH0_CLIENT_ID: "client-id",
      VITE_AUTH0_DOMAIN: "example.auth0.com",
      VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "",
    };

    expect(parseClientEnv(raw).success).toBe(true);
    expect(() => normalizeClientEnv(raw)).not.toThrow();
    expect(
      normalizeClientEnv(raw).VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
    ).toBeUndefined();
  });

  it("treats whitespace-only optional values as unset", () => {
    const result = parseClientEnv({
      VITE_DEV_AUTH_BYPASS: "true",
      VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "   ",
      VITE_API_ORIGIN: " \t ",
      VITE_AGENT_RUNTIME_ORIGIN: "",
      VITE_AGENT_RUNTIME_URL: "  ",
    });

    expect(result.success).toBe(true);
  });

  it("ignores non-string Vite built-ins such as DEV and PROD", () => {
    // import.meta.env also carries booleans, which must pass through untouched.
    const raw = {
      DEV: true,
      PROD: false,
      VITE_DEV_AUTH_BYPASS: "true",
      VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "",
    } as unknown as Record<string, string | undefined>;

    expect(() => normalizeClientEnv(raw)).not.toThrow();
    expect(parseClientEnv(raw).success).toBe(true);
  });

  it("treats a blank DEV_AUTH_BYPASS as the default false value", () => {
    const result = parseClientEnv({
      VITE_DEV_AUTH_BYPASS: "",
      VITE_AUTH0_AUDIENCE: "https://api.example.com",
      VITE_AUTH0_CLIENT_ID: "client-id",
      VITE_AUTH0_DOMAIN: "example.auth0.com",
    });

    expect(result.success).toBe(true);
  });

  it("still rejects a non-blank invalid optional URL", () => {
    const result = parseClientEnv({
      VITE_DEV_AUTH_BYPASS: "true",
      VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "not a url",
      VITE_API_ORIGIN: "also not a url",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join("."))).toEqual([
        "VITE_API_ORIGIN",
        "VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT",
      ]);
    }
  });

  it("still fails when required Auth0 fields are blank without the bypass flag", () => {
    const result = parseClientEnv({
      VITE_DEV_AUTH_BYPASS: "false",
      VITE_AUTH0_AUDIENCE: "",
      VITE_AUTH0_CLIENT_ID: "  ",
      VITE_AUTH0_DOMAIN: "",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path.join("."))).toEqual([
        "VITE_AUTH0_AUDIENCE",
        "VITE_AUTH0_CLIENT_ID",
        "VITE_AUTH0_DOMAIN",
      ]);
    }
  });
});

describe("parseClientEnv", () => {
  it("accepts an Auth0 configuration without the bypass flag", () => {
    const result = parseClientEnv({
      VITE_AUTH0_AUDIENCE: "https://api.example.com",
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
