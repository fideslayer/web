import { describe, expect, it } from "vitest";
import { resolveProxyTarget } from "./proxy-target";

describe("resolveProxyTarget", () => {
  it("proxies API paths with the query string to API_ORIGIN", () => {
    expect(
      resolveProxyTarget("/api/runs", "?a=1", {
        API_ORIGIN: "http://api.internal:9",
      }),
    ).toBe("http://api.internal:9/api/runs?a=1");
  });

  it("defaults API paths to the in-cluster API", () => {
    expect(resolveProxyTarget("/api/runs", "", {})).toBe(
      "http://api:8787/api/runs",
    );
  });

  it("uses VITE_API_ORIGIN and strips the trailing slash", () => {
    expect(
      resolveProxyTarget("/api/runs", "", {
        VITE_API_ORIGIN: "http://vite-api:9/",
      }),
    ).toBe("http://vite-api:9/api/runs");
  });

  it("sends agent runtime paths to AGENT_RUNTIME_ORIGIN", () => {
    expect(
      resolveProxyTarget("/api/copilotkit/x", "", {
        AGENT_RUNTIME_ORIGIN: "http://agent:1",
      }),
    ).toBe("http://agent:1/api/copilotkit/x");
  });

  it("sends artifact paths to the API origin", () => {
    expect(
      resolveProxyTarget("/artifacts/a.png", "", {
        API_ORIGIN: "http://api.internal:9",
      }),
    ).toBe("http://api.internal:9/artifacts/a.png");
  });

  it("sends OTLP traces to OTEL_COLLECTOR_ORIGIN", () => {
    expect(
      resolveProxyTarget("/v1/traces", "", {
        OTEL_COLLECTOR_ORIGIN: "http://otel:4318",
      }),
    ).toBe("http://otel:4318/v1/traces");
  });

  it("returns null for OTLP traces when no collector origin is set", () => {
    expect(resolveProxyTarget("/v1/traces", "", {})).toBeNull();
  });

  it("leaves paths served by this app to Next.js", () => {
    for (const pathname of [
      "/api/healthz",
      "/api/config",
      "/api/internal/auth/workspaces",
      "/api/oauth-authorization-server",
      "/runs",
    ]) {
      expect(resolveProxyTarget(pathname, "", {})).toBeUndefined();
    }
  });

  it("returns null for PostHog paths when no key is set", () => {
    expect(resolveProxyTarget("/ingest/e/", "", {})).toBeNull();
  });

  it("proxies PostHog paths when a key is set", () => {
    const environment = { VITE_POSTHOG_KEY: "phc_x" };
    expect(resolveProxyTarget("/ingest/e/", "", environment)).toBe(
      "https://eu.i.posthog.com/e/",
    );
    expect(resolveProxyTarget("/ingest/static/a.js", "", environment)).toBe(
      "https://eu-assets.i.posthog.com/static/a.js",
    );
    expect(resolveProxyTarget("/ingest/array/x", "", environment)).toBe(
      "https://eu-assets.i.posthog.com/array/x",
    );
  });
});
