import { describe, expect, it } from "vitest";
import { readRuntimeClientConfig, runtimeConfigScript } from "./runtime-config";

describe("runtime client config", () => {
  it("reads allowlisted names and ignores secrets and blanks", () => {
    expect(
      readRuntimeClientConfig({
        VITE_API_ORIGIN: "http://api:8787",
        NEXT_PUBLIC_VITE_AUTH0_DOMAIN: "tenant.example",
        VITE_POSTHOG_KEY: " ",
        DATABASE_URL: "postgres://secret",
      }),
    ).toMatchObject({
      VITE_API_ORIGIN: "http://api:8787",
      VITE_AUTH0_DOMAIN: "tenant.example",
    });
  });

  it("blanks the traces endpoint unless a collector origin is set", () => {
    expect(readRuntimeClientConfig({})).toEqual({
      VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT: "",
    });
    expect(
      readRuntimeClientConfig({ OTEL_COLLECTOR_ORIGIN: "http://otel:4318" }),
    ).not.toHaveProperty("VITE_OTEL_EXPORTER_OTLP_TRACES_ENDPOINT");
  });

  it("serves unprefixed sign-in settings under their VITE_ names, prefixed wins", () => {
    expect(
      readRuntimeClientConfig({
        AUTH_PROVIDER: "oidc",
        OIDC_AUTHORITY: "https://keycloak.local/realms/fl",
        OIDC_CLIENT_ID: "web",
        VITE_OIDC_CLIENT_ID: "explicit",
        API_ORIGIN: "http://api:8787",
      }),
    ).toMatchObject({
      VITE_AUTH_PROVIDER: "oidc",
      VITE_OIDC_AUTHORITY: "https://keycloak.local/realms/fl",
      VITE_OIDC_CLIENT_ID: "explicit",
    });
  });

  it("falls back to the unprefixed value when the prefixed one is blank", () => {
    expect(
      readRuntimeClientConfig({
        OIDC_CLIENT_ID: "web",
        VITE_OIDC_CLIENT_ID: " ",
      }),
    ).toMatchObject({ VITE_OIDC_CLIENT_ID: "web" });
  });

  it("serves OIDC_AUDIENCE under VITE_OIDC_AUDIENCE", () => {
    expect(
      readRuntimeClientConfig({
        OIDC_AUDIENCE: "https://registry.fideslayer.com",
      }),
    ).toEqual({ VITE_OIDC_AUDIENCE: "https://registry.fideslayer.com" });
  });

  it("serves OIDC_SCOPE under VITE_OIDC_SCOPE", () => {
    expect(
      readRuntimeClientConfig({
        OIDC_SCOPE: "openid profile email offline_access",
      }),
    ).toEqual({ VITE_OIDC_SCOPE: "openid profile email offline_access" });
  });

  it("escapes values that could close the script element", () => {
    const script = runtimeConfigScript({ VITE_APP_VERSION: "</script>" });
    expect(script).not.toContain("</script>");
    expect(script).toBe(
      'window.__FL_CONFIG__={"VITE_APP_VERSION":"\\u003c/script>"};\n',
    );
  });
});
