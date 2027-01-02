import { describe, expect, it, vi } from "vitest";
import { buildAuthorizationServerMetadata } from "./oauth-authorization-server-metadata";

const issuer = "https://fideslayer.example.com";

const discoveryDocument = {
  issuer: "https://keycloak.example.com/realms/fides",
  authorization_endpoint:
    "https://keycloak.example.com/realms/fides/protocol/openid-connect/auth",
  token_endpoint:
    "https://keycloak.example.com/realms/fides/protocol/openid-connect/token",
  registration_endpoint:
    "https://keycloak.example.com/realms/fides/clients-registrations/openid-connect",
};

function discoveryFetch(body: unknown, status = 200) {
  return vi.fn(
    async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      }),
  );
}

describe("authorization server metadata in oidc mode", () => {
  it("reads token and registration endpoints from the IdP discovery document", async () => {
    const fetchImpl = discoveryFetch(discoveryDocument);

    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY: "https://keycloak.example.com/realms/fides/",
        MCP_AUTH0_DOMAIN: "ignored.example.com",
      },
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      "https://keycloak.example.com/realms/fides/.well-known/openid-configuration",
      expect.objectContaining({ headers: { Accept: "application/json" } }),
    );
    expect(metadata).toMatchObject({
      issuer,
      token_endpoint: discoveryDocument.token_endpoint,
      registration_endpoint: discoveryDocument.registration_endpoint,
    });
    expect(metadata).not.toHaveProperty("authorization_endpoint");
    expect(metadata).toMatchObject({
      grant_types_supported: [],
      response_types_supported: [],
    });
    expect(metadata).not.toHaveProperty("code_challenge_methods_supported");
    expect(JSON.stringify(metadata)).not.toContain("auth0.com");
    expect(JSON.stringify(metadata)).not.toContain("ignored.example.com");
  });

  it("fetches discovery from OIDC_AUTHORITY_INTERNAL_URL and keeps the public issuer", async () => {
    const fetchImpl = discoveryFetch(discoveryDocument);

    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY: "https://keycloak.example.com/realms/fides",
        OIDC_AUTHORITY_INTERNAL_URL: "http://keycloak:8080/auth/realms/fides/",
      },
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      "http://keycloak:8080/auth/realms/fides/.well-known/openid-configuration",
      expect.anything(),
    );
    expect(metadata?.issuer).toBe(issuer);
    expect(metadata?.token_endpoint).toBe(discoveryDocument.token_endpoint);
  });

  it("uses VITE_OIDC_AUTHORITY when the internal URL is blank", async () => {
    const fetchImpl = discoveryFetch(discoveryDocument);

    await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY: "https://keycloak.example.com/realms/fides",
        OIDC_AUTHORITY_INTERNAL_URL: "",
      },
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      "https://keycloak.example.com/realms/fides/.well-known/openid-configuration",
      expect.anything(),
    );
  });

  it("omits registration_endpoint when the IdP does not publish one", async () => {
    const { registration_endpoint: _omitted, ...withoutRegistration } =
      discoveryDocument;

    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY: "https://keycloak.example.com/realms/fides",
      },
      fetchImpl: discoveryFetch(withoutRegistration),
    });

    expect(metadata).not.toHaveProperty("registration_endpoint");
    expect(metadata?.token_endpoint).toBe(discoveryDocument.token_endpoint);
  });

  it.each([
    ["the authority is missing", undefined, null],
    ["the IdP answers with an error", 500, null],
    ["the discovery document lacks token_endpoint", 200, { issuer }],
  ])("returns null when %s", async (_label, status, body) => {
    const fetchImpl =
      status === 200
        ? discoveryFetch(body)
        : vi.fn(async () => new Response("nope", { status: status ?? 500 }));

    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY:
          status === undefined
            ? undefined
            : "https://keycloak.example.com/realms/fides",
      },
      fetchImpl,
    });

    expect(metadata).toBeNull();
  });

  it("returns null when the network call fails", async () => {
    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY: "https://keycloak.example.com/realms/fides",
      },
      fetchImpl: vi.fn(async () => {
        throw new TypeError("fetch failed");
      }),
    });

    expect(metadata).toBeNull();
  });
});
