import { describe, expect, it } from "vitest";
import { parseClientEnv } from "../../env.schema";
import {
  DEFAULT_OIDC_SCOPE,
  missingOidcConfigKeys,
  parseOidcConfig,
  resolveAuthProviderKind,
} from "./auth-provider-config";

const auth0Env = {
  VITE_AUTH0_AUDIENCE: "https://api.example.com",
  VITE_AUTH0_CLIENT_ID: "auth0-client",
  VITE_AUTH0_DOMAIN: "auth.example.com",
};

const oidcEnv = {
  VITE_AUTH_PROVIDER: "oidc",
  VITE_OIDC_AUTHORITY: "https://keycloak.example.com/realms/fides",
  VITE_OIDC_CLIENT_ID: "fideslayer-web",
};

describe("resolveAuthProviderKind", () => {
  it("defaults to auth0 when the switch is unset or blank", () => {
    expect(resolveAuthProviderKind(undefined)).toBe("auth0");
    expect(resolveAuthProviderKind("")).toBe("auth0");
  });

  it("selects oidc only for the exact value oidc", () => {
    expect(resolveAuthProviderKind("oidc")).toBe("oidc");
    expect(resolveAuthProviderKind("auth0")).toBe("auth0");
  });
});

describe("parseOidcConfig", () => {
  it("applies the default scope and omits the audience when unset", () => {
    expect(parseOidcConfig(oidcEnv)).toEqual({
      authority: "https://keycloak.example.com/realms/fides",
      clientId: "fideslayer-web",
      scope: DEFAULT_OIDC_SCOPE,
    });
  });

  it("keeps a configured scope and audience and strips trailing slashes", () => {
    expect(
      parseOidcConfig({
        ...oidcEnv,
        VITE_OIDC_AUTHORITY: "https://idp.example.com/realms/x///",
        VITE_OIDC_SCOPE: "openid email",
        VITE_OIDC_AUDIENCE: "fideslayer-api",
      }),
    ).toEqual({
      authority: "https://idp.example.com/realms/x",
      clientId: "fideslayer-web",
      scope: "openid email",
      audience: "fideslayer-api",
    });
  });

  it("returns null and names the missing keys when required values are absent", () => {
    expect(parseOidcConfig({ VITE_OIDC_CLIENT_ID: "x" })).toBeNull();
    expect(missingOidcConfigKeys({})).toEqual([
      "VITE_OIDC_AUTHORITY",
      "VITE_OIDC_CLIENT_ID",
    ]);
  });
});

describe("client env validation by provider", () => {
  it("accepts oidc settings without any Auth0 setting", () => {
    const result = parseClientEnv(oidcEnv);
    expect(result.success).toBe(true);
  });

  it("reports missing OIDC keys, not Auth0 keys, in oidc mode", () => {
    const result = parseClientEnv({ VITE_AUTH_PROVIDER: "oidc" });
    expect(result.success).toBe(false);
    const paths = result.success
      ? []
      : result.error.issues.map((issue) => issue.path.join("."));
    expect(paths).toEqual(
      expect.arrayContaining(["VITE_OIDC_AUTHORITY", "VITE_OIDC_CLIENT_ID"]),
    );
    expect(paths.some((path) => path.startsWith("VITE_AUTH0_"))).toBe(false);
  });

  it("keeps the Auth0 default: Auth0 settings are required and OIDC settings are not", () => {
    expect(parseClientEnv(auth0Env).success).toBe(true);

    const missing = parseClientEnv({});
    expect(missing.success).toBe(false);
    const paths = missing.success
      ? []
      : missing.error.issues.map((issue) => issue.path.join("."));
    expect(paths).toEqual(
      expect.arrayContaining([
        "VITE_AUTH0_AUDIENCE",
        "VITE_AUTH0_CLIENT_ID",
        "VITE_AUTH0_DOMAIN",
      ]),
    );
    expect(paths.some((path) => path.startsWith("VITE_OIDC_"))).toBe(false);
  });

  it("does not require provider settings in dev auth bypass", () => {
    expect(parseClientEnv({ VITE_DEV_AUTH_BYPASS: "true" }).success).toBe(true);
    expect(
      parseClientEnv({
        VITE_DEV_AUTH_BYPASS: "true",
        VITE_AUTH_PROVIDER: "oidc",
      }).success,
    ).toBe(true);
  });
});
