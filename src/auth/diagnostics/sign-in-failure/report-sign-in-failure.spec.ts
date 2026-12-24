import { afterEach, beforeEach, expect, test, vi } from "vitest";

const config = vi.hoisted((): { current: { domain: string } | null } => ({
  current: { domain: "tenant.example" },
}));

vi.mock("../../config/authConfig", () => ({
  get auth0Config() {
    return config.current;
  },
}));

const { reportSignInFailure } = await import("../auth0-token-diagnostics");
const { providerFailure } = await import("../../email-code/email-code-error");

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  config.current = { domain: "tenant.example" };
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(null, { status: 202 }));
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("reports the Auth0 code and HTTP status without credentials, token purpose or messages", async () => {
  await reportSignInFailure(
    Object.assign(new Error("secret provider text"), {
      error: "unauthorized_client",
      statusCode: 403,
      email: "dev@acme.dev",
    }),
  );

  expect(fetchMock).toHaveBeenCalledTimes(1);
  const [url, init] = fetchMock.mock.calls[0] ?? [];
  expect(url).toBe("/api/v1/client-auth/diagnostics");
  expect(init?.method).toBe("POST");
  expect(init?.credentials).toBe("omit");
  expect(init?.keepalive).toBe(true);
  expect(init?.headers).toEqual({ "content-type": "application/json" });
  expect(JSON.parse(String(init?.body))).toEqual({
    auth0Domain: "tenant.example",
    failure: "unauthorized_client",
    httpStatus: 403,
    correlationId: expect.any(String),
  });
});

test("a failed fetch is reported as network_error and never throws", async () => {
  fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

  await expect(
    reportSignInFailure(new TypeError("Failed to fetch")),
  ).resolves.toBeUndefined();
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
    auth0Domain: "tenant.example",
    failure: "network_error",
    correlationId: expect.any(String),
  });
  expect(console.warn).toHaveBeenCalledWith("Auth diagnostic not sent");
});

test("a rejected report is logged with its status", async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));

  await reportSignInFailure(new Error("x"));

  expect(console.warn).toHaveBeenCalledWith("Auth diagnostic rejected", {
    status: 404,
  });
});

test("reports the code of a provider error from send code or magic link", async () => {
  const body = JSON.stringify({ error: "unauthorized_client" });

  await reportSignInFailure(
    await providerFailure(new Response(body, { status: 403 })),
  );

  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
    failure: "unauthorized_client",
    httpStatus: 403,
  });
});

test("sends nothing when Auth0 is not configured", async () => {
  config.current = null;

  await reportSignInFailure(new Error("x"));

  expect(fetchMock).not.toHaveBeenCalled();
});
