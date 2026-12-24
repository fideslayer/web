import { afterEach, beforeEach, expect, test, vi } from "vitest";

const config = vi.hoisted((): { current: { domain: string } | null } => ({
  current: { domain: "tenant.example" },
}));

vi.mock("../../config/authConfig", () => ({
  get auth0Config() {
    return config.current;
  },
}));

const { reportSignInFailure } = await import("./report-sign-in-failure");

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  config.current = { domain: "tenant.example" };
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(null, { status: 202 }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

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
  expect(init?.headers).toEqual({ "Content-Type": "application/json" });
  expect(JSON.parse(String(init?.body))).toEqual({
    auth0Domain: "tenant.example",
    failure: "unauthorized_client",
    httpStatus: 403,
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
  });
});

test("sends nothing when Auth0 is not configured", async () => {
  config.current = null;

  await reportSignInFailure(new Error("x"));

  expect(fetchMock).not.toHaveBeenCalled();
});
