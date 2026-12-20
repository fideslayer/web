import { afterEach, beforeEach, expect, test, vi } from "vitest";
// The scoped token's subject is the signed-in user, "user-a".
const registryToken = "h." + btoa(JSON.stringify({ sub: "user-a" })) + ".s";
vi.mock("../../registry/registry-access", () => ({
  activeRegistryWorkspaceId: () => "ws-a",
  currentRegistryAccess: vi.fn(() => ({
    baseUrl: "https://registry.test",
    token: "h." + btoa(JSON.stringify({ sub: "user-a" })) + ".s",
    workspaceId: "ws-a",
  })),
  onRegistryAccessMinted: () => undefined,
}));
import { currentRegistryAccess } from "../../registry/registry-access";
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
          Authorization: "Bearer " + registryToken,
        },
        keepalive: true,
        method: "POST",
      },
    ),
  );
});

test("drops a queued attribution when the signed-in identity changes", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  attributeClientAuthEvent(event);
  setDiagnosticIdentity("user-b");
  setDiagnosticAccessTokenProvider(async () => "token-b");
  await Promise.resolve();
  // The scoped token belongs to user-a, so it is never sent for user-b.
  expect(fetchMock).not.toHaveBeenCalled();
});

test("never acquires an Auth0 token for attribution", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 204 }));
  const provider = vi
    .fn()
    .mockRejectedValue(new Error("private provider message"));
  vi.stubGlobal("fetch", fetchMock);
  setDiagnosticAccessTokenProvider(provider);
  attributeClientAuthEvent(event);
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  expect(provider).not.toHaveBeenCalled();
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

test("keeps the attribution in the outbox when no registry access is cached yet", async () => {
  // Attribution checks the cache, then the outbox checks it again before it posts.
  vi.mocked(currentRegistryAccess)
    .mockReturnValueOnce(null)
    .mockReturnValueOnce(null);
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  setDiagnosticAccessTokenProvider(async () => "token-a");

  attributeClientAuthEvent(event);
  await Promise.resolve();

  expect(fetchMock).not.toHaveBeenCalled();
});

test("never sends a registry token whose subject is another user", async () => {
  vi.mocked(currentRegistryAccess).mockReturnValueOnce({
    baseUrl: "https://registry.test",
    token: "h." + btoa(JSON.stringify({ sub: "user-b" })) + ".s",
    workspaceId: "ws-a",
  });
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  setDiagnosticAccessTokenProvider(async () => "auth0-token");

  attributeClientAuthEvent(event);
  await Promise.resolve();

  expect(fetchMock).not.toHaveBeenCalled();
});
