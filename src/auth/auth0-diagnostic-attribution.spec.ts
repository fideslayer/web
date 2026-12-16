import { afterEach, beforeEach, expect, test, vi } from "vitest";
vi.mock("../registry-access", () => ({
  currentRegistryAccess: vi.fn(() => ({
    baseUrl: "https://registry.test",
    token: "scoped-token",
  })),
}));
import { currentRegistryAccess } from "../registry-access";
import {
  attributeClientAuthEvent,
  setDiagnosticIdentity,
  diagnosticSessionGeneration,
  setDiagnosticAccessTokenProvider,
} from "./auth0-diagnostic-attribution";

const event = {
  failure: "consent_required",
  tokenPurpose: "assistant",
  auth0Domain: "tenant.example.test",
  correlationId: "a66d5552-13c1-4e76-aaf9-74cc1d457451",
} as const;
beforeEach(() => {
  setDiagnosticIdentity("user-a");
});
afterEach(() => {
  setDiagnosticAccessTokenProvider(null);
  vi.unstubAllGlobals();
});

test("attributes the same event after ordinary API authentication is ready", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetchMock);
  attributeClientAuthEvent(event);
  expect(fetchMock).not.toHaveBeenCalled();
  setDiagnosticAccessTokenProvider(() => Promise.resolve("test-api-token"));
  await vi.waitFor(() =>
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      "https://registry.test/api/v1/client-auth/diagnostics/attributed",
      {
        body: JSON.stringify(event),
        credentials: "omit",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer scoped-token",
        },
        keepalive: true,
        method: "POST",
      },
    ),
  );
});

test("drops attribution if the authenticated session changes during token acquisition", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  let resolveToken: (value: string) => void = () => undefined;
  setDiagnosticAccessTokenProvider(
    () =>
      new Promise((resolve) => {
        resolveToken = resolve;
      }),
  );
  attributeClientAuthEvent(event);
  setDiagnosticAccessTokenProvider(null);
  resolveToken("old-user-token");
  await Promise.resolve();
  expect(fetchMock).not.toHaveBeenCalled();
});

test("does not retry or recursively report API acquisition failures", async () => {
  const fetchMock = vi.fn();
  const provider = vi
    .fn()
    .mockRejectedValue(new Error("private provider message"));
  vi.stubGlobal("fetch", fetchMock);
  setDiagnosticAccessTokenProvider(provider);
  attributeClientAuthEvent(event);
  await Promise.resolve();
  expect(provider).toHaveBeenCalledTimes(1);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("drops a late acquisition failure originating in a previous identity generation", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const oldGeneration = diagnosticSessionGeneration();
  setDiagnosticIdentity("user-b");
  setDiagnosticAccessTokenProvider(async () => "token-b");
  attributeClientAuthEvent(event, oldGeneration);
  await Promise.resolve();
  expect(fetchMock).not.toHaveBeenCalled();
});

test("sends nothing when no registry access is cached yet", async () => {
  vi.mocked(currentRegistryAccess).mockReturnValueOnce(null);
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);

  await attributeClientAuthEvent(event);

  expect(fetchMock).not.toHaveBeenCalled();
});
