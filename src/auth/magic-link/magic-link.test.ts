import type { AuthLoginOptions } from "../session/auth-session-types";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("../config/authConfig", () => ({
  auth0AuthorizationScope: "openid profile email offline_access",
  auth0Config: { domain: "tenant.example", clientId: "spa-client" },
  auth0RedirectUri: "https://app.example/auth/callback",
}));

const SAVED_TX_KEY = "fideslayer.magicLink.transaction";
const SDK_TX_KEY = "a0.spajs.txs.spa-client";
const SAVED_TX = '{"state":"s1"}';
const AUTHORIZE_URL =
  "https://tenant.example/authorize?client_id=spa-client&redirect_uri=https%3A%2F%2Fapp.example%2Fauth%2Fcallback&response_type=code&response_mode=query&scope=openid&audience=api&state=s1&nonce=n1&code_challenge=c1&code_challenge_method=S256&connection=email";

function createStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

// Mimics the SDK: it saves its transaction, then hands the authorize URL to openUrl.
function fakeLoginWithRedirect() {
  return vi.fn(async (options?: AuthLoginOptions) => {
    sessionStorage.setItem(SDK_TX_KEY, SAVED_TX);
    await options?.openUrl?.(AUTHORIZE_URL);
  });
}

beforeEach(() => {
  vi.stubGlobal("localStorage", createStorage());
  vi.stubGlobal("sessionStorage", createStorage());
});
afterEach(() => vi.unstubAllGlobals());

test("sends the SDK state, nonce and PKCE challenge with the magic link request", async () => {
  const { sendMagicLink } = await import("./magic-link");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(new Response("{}", { status: 200 })),
  );

  await sendMagicLink("a@b.co", "/systems", fakeLoginWithRedirect(), fetchImpl);

  const [url, init] = fetchImpl.mock.calls[0] ?? [];
  expect(url).toBe("https://tenant.example/passwordless/start");
  expect(init?.method).toBe("POST");
  expect(init?.headers).toEqual({ "Content-Type": "application/json" });
  expect(JSON.parse(String(init?.body))).toEqual({
    client_id: "spa-client",
    connection: "email",
    email: "a@b.co",
    send: "link",
    authParams: {
      redirect_uri: "https://app.example/auth/callback",
      response_type: "code",
      response_mode: "query",
      scope: "openid",
      audience: "api",
      state: "s1",
      nonce: "n1",
      code_challenge: "c1",
      code_challenge_method: "S256",
    },
  });
  expect(localStorage.getItem(SAVED_TX_KEY)).toBe(SAVED_TX);
});

test("rejects with a typed error that holds the status and code, not the provider text", async () => {
  const { sendMagicLink } = await import("./magic-link");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(
        JSON.stringify({
          error: "bad_request",
          error_description: "bad email",
        }),
        { status: 400 },
      ),
    ),
  );

  const result = sendMagicLink("bad", "/", fakeLoginWithRedirect(), fetchImpl);

  await expect(result).rejects.not.toThrow("bad email");
  await expect(result).rejects.toMatchObject({
    name: "EmailCodeError",
    error: "bad_request",
    statusCode: 400,
  });
});

test("restores the SDK transaction when the callback state matches", async () => {
  const { restoreMagicLinkTransaction } = await import("./magic-link");
  localStorage.setItem(SAVED_TX_KEY, SAVED_TX);

  restoreMagicLinkTransaction("spa-client", {
    pathname: "/auth/callback",
    search: "?code=c&state=s1",
  });

  expect(sessionStorage.getItem(SDK_TX_KEY)).toBe(SAVED_TX);
  expect(localStorage.getItem(SAVED_TX_KEY)).toBeNull();
});

test("keeps the saved transaction when the callback state differs", async () => {
  const { restoreMagicLinkTransaction } = await import("./magic-link");
  localStorage.setItem(SAVED_TX_KEY, SAVED_TX);

  restoreMagicLinkTransaction("spa-client", {
    pathname: "/auth/callback",
    search: "?code=c&state=other",
  });

  expect(sessionStorage.getItem(SDK_TX_KEY)).toBeNull();
  expect(localStorage.getItem(SAVED_TX_KEY)).toBe(SAVED_TX);
});

test("ignores pages that are not the auth callback", async () => {
  const { restoreMagicLinkTransaction } = await import("./magic-link");
  localStorage.setItem(SAVED_TX_KEY, SAVED_TX);

  restoreMagicLinkTransaction("spa-client", {
    pathname: "/systems",
    search: "?code=c&state=s1",
  });

  expect(sessionStorage.getItem(SDK_TX_KEY)).toBeNull();
  expect(localStorage.getItem(SAVED_TX_KEY)).toBe(SAVED_TX);
});
