import { afterEach, beforeEach, expect, it, vi } from "vitest";
const config = vi.hoisted((): { current: { domain: string } | null } => ({
  current: { domain: "tenant.example" },
}));
vi.mock("../config/authConfig", () => ({
  get auth0Config() {
    return config.current;
  },
}));
vi.mock("../../registry/registry-access", () => ({
  activeRegistryWorkspaceId: () => null,
  currentRegistryAccess: vi.fn(() => null),
  onRegistryAccessMinted: () => undefined,
  registryUserEpoch: () => 0,
}));
import { currentRegistryAccess } from "../../registry/registry-access";
import {
  auth0TokenFailureDiagnostic,
  reportAuth0TokenFailure,
  reportSignInFailure,
} from "./auth0-token-diagnostics";
import {
  isUserCodeMistake,
  providerFailure,
  providerFetch,
} from "../sign-in-error/sign-in-error";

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

it("sends nothing when no registry access is cached yet", async () => {
  expect(currentRegistryAccess()).toBeNull();

  await reportAuth0TokenFailure(
    auth0TokenFailureDiagnostic({ error: "access_denied", statusCode: 403 }),
    "api",
  );

  expect(fetchMock).not.toHaveBeenCalled();
});

it("reports the Auth0 code and HTTP status without credentials, token purpose or messages", async () => {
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

it("a failed fetch is reported as network_error and never throws", async () => {
  const offline = () => Promise.reject(new TypeError("Failed to fetch"));
  const failed = await providerFetch(offline, "https://x.test", {}).catch(
    (error: unknown) => error,
  );
  fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

  await expect(reportSignInFailure(failed)).resolves.toBeUndefined();
  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toEqual({
    auth0Domain: "tenant.example",
    failure: "network_error",
    correlationId: expect.any(String),
  });
  expect(console.warn).toHaveBeenCalledWith(
    "Auth diagnostic not sent",
    expect.objectContaining({ correlationId: expect.any(String) }),
  );
  expect(console.error).toHaveBeenCalledWith(
    "Sign-in failed",
    expect.objectContaining({ cause: "TypeError" }),
  );
});

it("a rejected report is logged with its status", async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));

  await reportSignInFailure(new Error("x"));

  expect(console.warn).toHaveBeenCalledWith(
    "Auth diagnostic rejected",
    expect.objectContaining({ status: 404 }),
  );
});

it("reports the code of a provider error from send code or magic link", async () => {
  const body = JSON.stringify({ error: "unauthorized_client" });

  await reportSignInFailure(
    await providerFailure(new Response(body, { status: 403 })),
  );

  expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({
    failure: "unauthorized_client",
    httpStatus: 403,
  });
});

it("logs but sends nothing when Auth0 is not configured", async () => {
  config.current = null;

  await reportSignInFailure(new Error("x"));

  expect(fetchMock).not.toHaveBeenCalled();
  expect(console.error).toHaveBeenCalled();
});

it.each([
  [403, "invalid_grant", "Wrong email or verification code.", true],
  [401, "access_denied", "The verification code has expired.", true],
  [500, "server_error", "The verification code has expired.", false],
  [403, "access_denied", "Origin is not allowed", false],
  [403, "unauthorized_client", "Client secret expired", false],
])(
  "%i %s (%s) is the person's mistake: %s",
  async (status, error, error_description, mistake) => {
    const body = JSON.stringify({ error, error_description });

    const failure = await providerFailure(new Response(body, { status }));

    expect(isUserCodeMistake(failure)).toBe(mistake);
  },
);
