import { act, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { assistantTokenRetry } from "./use-assistant-access-token";
import { useRefreshingAccessToken } from "./use-refreshing-access-token";

vi.mock("./authConfig", () => ({
  auth0Config: { domain: "auth.example.test" },
  auth0RedirectUri: "https://app.example.test/auth/callback",
  assistantAuthorizationScope: "fideslayer:read fideslayer:write",
}));
vi.mock("./auth0-token-diagnostics", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./auth0-token-diagnostics")>()),
  reportAuth0TokenFailure: vi.fn(),
}));

const network = Object.assign(new Error("Network"), { error: "network_error" });
const consent = Object.assign(new Error("Consent"), {
  error: "consent_required",
});
let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let observed: { error: Error | null; token: string | null };

function Probe({ getToken }: { getToken: () => Promise<string> }) {
  observed = useRefreshingAccessToken(
    true,
    getToken,
    "https://mcp.example.test",
    "fideslayer:read",
    "user",
    assistantTokenRetry,
  );
  return null;
}

async function mount(getToken: () => Promise<string>) {
  await act(async () => {
    root.render(
      <StrictMode>
        <Probe getToken={getToken} />
      </StrictMode>,
    );
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

test("retries a network-error token request every 60 s until it succeeds", async () => {
  const getToken = vi
    .fn<() => Promise<string>>()
    .mockRejectedValueOnce(network)
    .mockRejectedValueOnce(network)
    .mockResolvedValue("token");
  await mount(getToken);
  expect(observed.error).toBe(network);
  const first = getToken.mock.calls.length;
  await act(() => vi.advanceTimersByTimeAsync(60_000));
  expect(getToken.mock.calls.length).toBeGreaterThan(first);
  expect(observed.token).toBeNull();
  // The second retry waits 120 s, because each failed retry doubles the wait.
  await act(() => vi.advanceTimersByTimeAsync(120_000));
  expect(observed).toEqual({ error: null, token: "token" });
});

test("stops retrying a network-error token request after the cap", async () => {
  const getToken = vi.fn<() => Promise<string>>().mockRejectedValue(network);
  await mount(getToken);
  await act(() => vi.advanceTimersByTimeAsync(3_600_000));
  const calls = getToken.mock.calls.length;
  await act(() => vi.advanceTimersByTimeAsync(3_600_000));
  expect(getToken.mock.calls.length).toBe(calls);
});

test("retries a failure that carries only a code", async () => {
  const timeout = Object.assign(new Error("Timeout"), { code: "timeout" });
  const getToken = vi
    .fn<() => Promise<string>>()
    .mockRejectedValueOnce(timeout)
    .mockRejectedValueOnce(timeout)
    .mockResolvedValue("token");
  await mount(getToken);
  const first = getToken.mock.calls.length;
  await act(() => vi.advanceTimersByTimeAsync(60_000));
  expect(getToken.mock.calls.length).toBeGreaterThan(first);
});

test("does not retry a consent-required failure", async () => {
  const getToken = vi.fn<() => Promise<string>>().mockRejectedValue(consent);
  await mount(getToken);
  const calls = getToken.mock.calls.length;
  await act(() => vi.advanceTimersByTimeAsync(180_000));
  expect(getToken.mock.calls.length).toBe(calls);
  expect(observed.error).toBe(consent);
});
