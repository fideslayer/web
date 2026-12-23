import type { AuthLoginOptions } from "./session/auth-session-types";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

vi.mock("./config/authConfig", () => ({
  auth0AuthorizationScope: "openid profile email offline_access",
  auth0Config: {
    audience: "api",
    agentMcpAudience: "",
    domain: "tenant.example",
    clientId: "spa-client",
  },
  auth0RedirectUri: "https://app.example/auth/callback",
}));

const AUTHORIZE_URL =
  "https://tenant.example/authorize?client_id=spa-client&state=s1&nonce=n1&code_challenge=c1&code_challenge_method=S256&connection=email";

// Mimics the SDK: it hands the authorize URL to openUrl instead of navigating.
function fakeLoginWithRedirect() {
  return vi.fn(async (options?: AuthLoginOptions) => {
    await options?.openUrl?.(AUTHORIZE_URL);
  });
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status });
}

beforeEach(() => {
  vi.stubGlobal("location", { assign: vi.fn() });
});
afterEach(() => vi.unstubAllGlobals());

test("send asks Auth0 for a code, not a link", async () => {
  const { sendEmailCode } = await import("./email-code");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(jsonResponse({}, 200)),
  );

  await sendEmailCode("a@b.co", fetchImpl);

  const [url, init] = fetchImpl.mock.calls[0] ?? [];
  expect(url).toBe("https://tenant.example/passwordless/start");
  expect(JSON.parse(String(init?.body))).toEqual({
    client_id: "spa-client",
    connection: "email",
    email: "a@b.co",
    send: "code",
  });
});

test("verify posts the OTP and continues the captured authorize URL with login_ticket", async () => {
  const { verifyEmailCode } = await import("./email-code");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(jsonResponse({ login_ticket: "tkt 1" })),
  );
  const loginWithRedirect = fakeLoginWithRedirect();

  await verifyEmailCode({
    email: "a@b.co",
    code: "482193",
    returnTo: "/systems",
    loginWithRedirect,
    fetchImpl,
  });

  expect(loginWithRedirect).toHaveBeenCalledWith(
    expect.objectContaining({ appState: { returnTo: "/systems" } }),
  );
  const [url, init] = fetchImpl.mock.calls[0] ?? [];
  expect(url).toBe("https://tenant.example/co/authenticate");
  expect(init?.credentials).toBe("include");
  expect(JSON.parse(String(init?.body))).toEqual({
    client_id: "spa-client",
    username: "a@b.co",
    otp: "482193",
    realm: "email",
    credential_type: "http://auth0.com/oauth/grant-type/passwordless/otp",
  });
  expect(globalThis.location.assign).toHaveBeenCalledWith(
    `${AUTHORIZE_URL}&login_ticket=tkt%201`,
  );
});

test.each([
  ["invalid_grant", 403, { error: "invalid_grant" }, "wrong"],
  [
    "expired code",
    403,
    { error: "invalid_grant", error_description: "Code expired" },
    "expired",
  ],
  ["access_denied", 403, { error: "access_denied" }, "wrong"],
  ["too_many_attempts", 403, { error: "too_many_attempts" }, "tooMany"],
  ["HTTP 429", 429, {}, "tooMany"],
  ["unknown provider error", 500, { error: "server_error" }, "error"],
])("verify maps %s to %s", async (_name, status, body, state) => {
  const { verifyEmailCode, EmailCodeError } = await import("./email-code");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(jsonResponse(body, status)),
  );

  const result = verifyEmailCode({
    email: "a@b.co",
    code: "000000",
    returnTo: "/",
    loginWithRedirect: fakeLoginWithRedirect(),
    fetchImpl,
  });

  await expect(result).rejects.toBeInstanceOf(EmailCodeError);
  await expect(result).rejects.toMatchObject({ state });
  expect(globalThis.location.assign).not.toHaveBeenCalled();
});

test("verify without a login ticket is a generic error", async () => {
  const { verifyEmailCode } = await import("./email-code");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(jsonResponse({}, 200)),
  );

  await expect(
    verifyEmailCode({
      email: "a@b.co",
      code: "000000",
      returnTo: "/",
      loginWithRedirect: fakeLoginWithRedirect(),
      fetchImpl,
    }),
  ).rejects.toMatchObject({ state: "error" });
});

test("send maps HTTP 429 to tooMany and keeps provider text out of the error", async () => {
  const { sendEmailCode } = await import("./email-code");
  const fetchImpl = vi.fn<typeof fetch>(() =>
    Promise.resolve(jsonResponse({ error_description: "secret detail" }, 429)),
  );

  await expect(sendEmailCode("a@b.co", fetchImpl)).rejects.toMatchObject({
    state: "tooMany",
    message: "tooMany",
  });
});

test("the code is six digits and resend waits 30 seconds, as in Figma D5", async () => {
  const { EMAIL_CODE_COOLDOWN_SECONDS, EMAIL_CODE_LENGTH } =
    await import("./email-code");
  expect(EMAIL_CODE_LENGTH).toBe(6);
  expect(EMAIL_CODE_COOLDOWN_SECONDS).toBe(30);
});
