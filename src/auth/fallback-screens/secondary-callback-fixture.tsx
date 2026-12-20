import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import { SecondaryCallbackRecovery } from "./SecondaryCallbackRecovery";

const clientId = "callback-regression";
const audience = "api-regression";
const scope = "openid profile email offline_access";
export const transactionKey = `a0.spajs.txs.${clientId}`;
export const returnTo = "/workspaces/regression?tab=reports";
export const transaction = {
  state: "sdk-generated-state",
  code_verifier: "sdk-generated-pkce-verifier",
  nonce: "sdk-generated-nonce",
  response_type: "code",
  audience: "mcp-regression",
  scope,
  appState: { returnTo, assistantAuthorization: true },
};

export function seedApiSession() {
  const decodedToken = {
    user: { sub: "user-a" },
    claims: { sub: "user-a", exp: Math.floor(Date.now() / 1000) + 3600 },
  };
  localStorage.setItem(
    `@@auth0spajs@@::${clientId}::@@user@@`,
    JSON.stringify({ id_token: "fixture-id-token", decodedToken }),
  );
  localStorage.setItem(
    `@@auth0spajs@@::${clientId}::${audience}::${scope}`,
    JSON.stringify({
      body: {
        access_token: "api-token",
        id_token: "fixture-id-token",
        decodedToken,
        audience,
        scope,
        client_id: clientId,
      },
      expiresAt: Math.floor(Date.now() / 1000) + 3600,
    }),
  );
}

export let observed: ReturnType<typeof useAuth0>;
function Probe() {
  observed = useAuth0();
  return null;
}

export function CallbackFixture() {
  return (
    <Auth0Provider
      clientId={clientId}
      domain="callback.example.test"
      cacheLocation="localstorage"
      authorizationParams={{ audience, scope }}
      useRefreshTokens
      useMrrt
    >
      <SecondaryCallbackRecovery
        clientId={clientId}
        assistantAudience="mcp-regression"
        apiAudience={audience}
      >
        <Probe />
      </SecondaryCallbackRecovery>
    </Auth0Provider>
  );
}
