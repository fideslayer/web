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

describe("authorization server metadata in auth0 mode", () => {
  it("keeps the Auth0 endpoints and does not call the network", async () => {
    const fetchImpl = discoveryFetch(discoveryDocument);

    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: { MCP_AUTH0_DOMAIN: "auth.example.com" },
      fetchImpl,
    });

    expect(metadata).toEqual({
      code_challenge_methods_supported: ["S256"],
      grant_types_supported: ["authorization_code"],
      issuer,
      registration_endpoint: "https://auth.example.com/oidc/register",
      response_types_supported: ["code"],
      scopes_supported: [
        "openid",
        "profile",
        "email",
        "offline_access",
        "fideslayer:read",
        "fideslayer:write",
      ],
      token_endpoint: "https://auth.example.com/oauth/token",
    });
    expect(metadata).not.toHaveProperty("authorization_endpoint");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("falls back to the build-time Auth0 domain", async () => {
    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: { VITE_AUTH0_DOMAIN: "build.example.com" },
      fetchImpl: discoveryFetch(discoveryDocument),
    });

    expect(metadata?.token_endpoint).toBe(
      "https://build.example.com/oauth/token",
    );
  });
});
