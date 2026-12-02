import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("./authConfig", () => ({
  auth0AuthorizationScope: "openid profile email offline_access",
  auth0Config: { domain: "tenant.example", clientId: "spa-client" },
  auth0RedirectUri: "https://app.example/auth/callback",
}));

const RETURN_TO_KEY = "fideslayer.magicLink.returnTo";

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  });
});
afterEach(() => vi.unstubAllGlobals());

test("posts a magic link request and returns to the saved path once", async () => {
  const { sendMagicLink, takeMagicLinkReturnTo } = await import("./magic-link");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(new Response("{}", { status: 200 })),
  );

  await sendMagicLink("a@b.co", "/systems", fetchImpl);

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
      scope: "openid profile email offline_access",
    },
  });
  expect(takeMagicLinkReturnTo()).toBe("/systems");
  expect(takeMagicLinkReturnTo()).toBe("/");
});

test("rejects with the Auth0 error description", async () => {
  const { sendMagicLink } = await import("./magic-link");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(JSON.stringify({ error_description: "bad email" }), {
        status: 400,
      }),
    ),
  );

  await expect(sendMagicLink("bad", "/", fetchImpl)).rejects.toThrow(
    "bad email",
  );
});

test("detects only the magic link landing without state", async () => {
  const { isMagicLinkLanding } = await import("./magic-link");

  expect(
    isMagicLinkLanding({ pathname: "/auth/callback", search: "?code=c" }),
  ).toBe(true);
  expect(
    isMagicLinkLanding({
      pathname: "/auth/callback",
      search: "?code=c&state=s",
    }),
  ).toBe(false);
  expect(isMagicLinkLanding({ pathname: "/systems", search: "?code=c" })).toBe(
    false,
  );
});

test("ignores return paths that leave the origin", async () => {
  const { takeMagicLinkReturnTo } = await import("./magic-link");
  localStorage.setItem(RETURN_TO_KEY, "//evil.example");

  expect(takeMagicLinkReturnTo()).toBe("/");
});
