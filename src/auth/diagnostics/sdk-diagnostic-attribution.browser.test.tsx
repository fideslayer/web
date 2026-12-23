import { Auth0Provider, InMemoryCache, useAuth0 } from "@auth0/auth0-react";
import { useCallback } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { afterEach, expect, test, vi } from "vitest";
import { store } from "../../app/store";
import { useApiTokenProvider } from "../use-api-token-provider";
import {
  attributeClientAuthEvent,
  setDiagnosticAccessTokenProvider,
} from "./auth0-diagnostic-attribution";

vi.mock("../config/authConfig", () => ({
  auth0Config: { audience: "api-regression" },
}));
const clientId = "diagnostic-regression";
const scope = "openid profile email";
const userKey = `@@auth0spajs@@::${clientId}::@@user@@`;
const tokenKey = `@@auth0spajs@@::${clientId}::api-regression::${scope}`;
let values = new InMemoryCache().enclosedCache;
let release = () => {};
let acquisitionPaused = false;
let delay = false;
let renderedIdentity: string | undefined;
let identityAtClaimsRead: string | undefined;
let ready = false;
const cache = {
  get: async <T,>(key: string): Promise<T | undefined> => {
    if (key === tokenKey && delay) {
      delay = false;
      await new Promise<void>((resolve) => {
        release = resolve;
        acquisitionPaused = true;
      });
    }
    if (key === userKey) identityAtClaimsRead = renderedIdentity;
    return values.get<T>(key);
  },
  set: (key: string, value: unknown) => {
    void values.set(key, value);
  },
  remove: (key: string) => {
    void values.remove(key);
  },
};
function seed(identity: string) {
  const decodedToken = {
    user: { sub: identity },
    claims: { sub: identity, exp: Math.floor(Date.now() / 1000) + 3600 },
  };
  const idToken = { id_token: `id-${identity}`, decodedToken };
  void values.set(userKey, idToken);
  void values.set(tokenKey, {
    body: {
      ...idToken,
      access_token: `token-${identity}`,
      audience: "api-regression",
      scope,
      client_id: clientId,
    },
    expiresAt: Math.floor(Date.now() / 1000) + 3600,
  });
}
function Probe() {
  const auth = useAuth0();
  const { getAccessTokenSilently } = auth;
  // Keep the adapter stable like the production one, or the token effect re-runs on every render.
  const getAccessToken = useCallback<Parameters<typeof useApiTokenProvider>[1]>(
    async (options) => {
      const token = await getAccessTokenSilently(options);
      if (!token) throw new Error("Auth0 returned no access token.");
      return token;
    },
    [getAccessTokenSilently],
  );
  renderedIdentity = auth.user?.sub;
  ready = useApiTokenProvider(
    auth.isAuthenticated,
    getAccessToken,
    auth.user?.sub,
    auth.getIdTokenClaims,
  ).isReady;
  return null;
}
let root: ReturnType<typeof createRoot> | undefined;
let container: HTMLDivElement;
afterEach(() => {
  root?.unmount();
  container.remove();
  values = new InMemoryCache().enclosedCache;
  setDiagnosticAccessTokenProvider(null);
  vi.unstubAllGlobals();
});

test.each([false, true])(
  "SDK cache identity validation before React commit (switch=%s)",
  async (switchIdentity) => {
    ready = false;
    acquisitionPaused = false;
    renderedIdentity = undefined;
    seed("a");
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    root.render(
      <Auth0Provider
        clientId={clientId}
        domain="callback.example.test"
        cache={cache}
        authorizationParams={{ audience: "api-regression", scope }}
      >
        <Provider store={store}>
          <Probe />
        </Provider>
      </Auth0Provider>,
    );
    await vi.waitFor(() => expect(ready).toBe(true));
    expect(renderedIdentity).toBe("a");
    delay = true;
    attributeClientAuthEvent({
      failure: "consent_required",
      tokenPurpose: "assistant",
      auth0Domain: "callback.example.test",
      correlationId: "a66d5552-13c1-4e76-aaf9-74cc1d457451",
    });
    await vi.waitFor(() => expect(acquisitionPaused).toBe(true));
    if (switchIdentity) seed("b");
    release();
    // Drain SDK promise continuations without yielding to React's task scheduler.
    for (let step = 0; step < 100; step += 1) await Promise.resolve();
    expect(identityAtClaimsRead).toBe("a");
    expect(fetchMock).toHaveBeenCalledTimes(switchIdentity ? 0 : 1);
    if (!switchIdentity) {
      expect(fetchMock.mock.calls[0]?.[1].headers.Authorization).toBe(
        "Bearer token-a",
      );
    }
    await vi.waitFor(() =>
      expect(renderedIdentity).toBe(switchIdentity ? "b" : "a"),
    );
    expect(fetchMock).toHaveBeenCalledTimes(switchIdentity ? 0 : 1);
  },
);
