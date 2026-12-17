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

describe("authorization server metadata env names", () => {
  it("uses oidc discovery with runtime-only env and never emits https:///", async () => {
    const fetchImpl = discoveryFetch(discoveryDocument);

    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: {
        AUTH_PROVIDER: "oidc",
        OIDC_AUTHORITY: "https://keycloak.example.com/realms/fides",
        OIDC_CLIENT_ID: "web",
      },
      fetchImpl,
    });

    expect(metadata).toMatchObject({
      token_endpoint: discoveryDocument.token_endpoint,
      registration_endpoint: discoveryDocument.registration_endpoint,
    });
    expect(JSON.stringify(metadata)).not.toContain("https:///");
  });

  it("prefers runtime names over VITE names", async () => {
    const fetchImpl = discoveryFetch(discoveryDocument);

    await buildAuthorizationServerMetadata({
      issuer,
      env: {
        AUTH_PROVIDER: "oidc",
        OIDC_AUTHORITY: "https://runtime.example.com",
        VITE_AUTH_PROVIDER: "auth0",
        VITE_OIDC_AUTHORITY: "https://build.example.com",
      },
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      "https://runtime.example.com/.well-known/openid-configuration",
      expect.anything(),
    );
  });
});
