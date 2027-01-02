import { describe, expect, it, vi } from "vitest";
import { buildAuthorizationServerMetadata } from "./oauth-authorization-server-metadata";

const issuer = "https://fideslayer.example.com";
const publicAuthority = "https://keycloak.example.com/auth/realms/fides";
const internalAuthority = "http://keycloak:8080/auth/realms/fides";

// Keycloak without a fixed hostname publishes endpoints under the address it was reached on.
const internalDiscoveryDocument = {
  token_endpoint: `${internalAuthority}/protocol/openid-connect/token`,
  registration_endpoint: `${internalAuthority}/clients-registrations/openid-connect`,
};

function discoveryFetch(body: unknown) {
  return vi.fn(
    async () =>
      new Response(JSON.stringify(body), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
  );
}

describe("internal OIDC authority for server-side discovery", () => {
  it("advertises token and registration endpoints under the public authority", async () => {
    const metadata = await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY: publicAuthority,
        OIDC_AUTHORITY_INTERNAL_URL: internalAuthority,
      },
      fetchImpl: discoveryFetch(internalDiscoveryDocument),
    });

    expect(metadata).toMatchObject({
      token_endpoint: `${publicAuthority}/protocol/openid-connect/token`,
      registration_endpoint: `${publicAuthority}/clients-registrations/openid-connect`,
    });
    expect(JSON.stringify(metadata)).not.toContain("keycloak:8080");
  });

  it("treats a whitespace-only internal URL as unset", async () => {
    const fetchImpl = discoveryFetch(internalDiscoveryDocument);

    await buildAuthorizationServerMetadata({
      issuer,
      env: {
        VITE_AUTH_PROVIDER: "oidc",
        VITE_OIDC_AUTHORITY: publicAuthority,
        OIDC_AUTHORITY_INTERNAL_URL: "   ",
      },
      fetchImpl,
    });

    expect(fetchImpl).toHaveBeenCalledWith(
      `${publicAuthority}/.well-known/openid-configuration`,
      expect.anything(),
    );
  });
});
