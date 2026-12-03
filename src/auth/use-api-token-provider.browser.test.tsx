import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { store } from "../app/store";
import { I18nProvider } from "../i18n";
import { useApiTokenProvider } from "./use-api-token-provider";
import {
  attributeClientAuthEvent,
  setDiagnosticAccessTokenProvider,
} from "./auth0-diagnostic-attribution";

const event = {
  auth0Domain: "callback.example.test",
  failure: "consent_required",
  tokenPurpose: "assistant",
  correlationId: "a66d5552-13c1-4e76-aaf9-74cc1d457451",
} as const;
const claimsGetter = vi.fn<() => Promise<{ sub: string }>>();
const getter = vi.fn<() => Promise<string>>();
let root: ReturnType<typeof createRoot>;
let container: HTMLDivElement;
let ready = false;
let resolveToken: (token: string) => void;
const fetchMock = vi.fn();
function Probe({ identity }: { identity: string }) {
  ready = useApiTokenProvider(true, getter, identity, claimsGetter).isReady;
  return null;
}
function render(identity: string) {
  claimsGetter.mockResolvedValue({ sub: identity });
  root.render(
    <Provider store={store}>
      <I18nProvider initialLocale="en">
        <Probe identity={identity} />
      </I18nProvider>
    </Provider>,
  );
}
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  ready = false;
  getter.mockReset();
  fetchMock.mockReset().mockResolvedValue(new Response(null, { status: 204 }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  root.unmount();
  container.remove();
  setDiagnosticAccessTokenProvider(null);
  vi.unstubAllGlobals();
});

test("stable SDK getter cannot attribute A's delayed event with B's token", async () => {
  getter.mockResolvedValue("token-a");
  render("subject-a");
  await vi.waitFor(() => expect(ready).toBe(true));
  getter.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveToken = resolve;
      }),
  );
  attributeClientAuthEvent(event);
  getter.mockResolvedValue("token-b");
  render("subject-b");
  await vi.waitFor(() => expect(getter).toHaveBeenCalledTimes(3));
  resolveToken("token-b");
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(fetchMock).not.toHaveBeenCalled();
  attributeClientAuthEvent(event);
  await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
  expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
    body: JSON.stringify(event),
    headers: { Authorization: "Bearer token-b" },
  });
});

test("drops A's pre-readiness queue on identity switch with the same SDK getter", async () => {
  getter.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveToken = resolve;
      }),
  );
  render("subject-a");
  await vi.waitFor(() => expect(getter).toHaveBeenCalledTimes(1));
  attributeClientAuthEvent(event);
  getter.mockResolvedValue("token-b");
  render("subject-b");
  await vi.waitFor(() => expect(ready).toBe(true));
  resolveToken("token-b");
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(fetchMock).not.toHaveBeenCalled();
});

test("clearSession diagnostic reset drops in-flight and queued events even for the same identity", async () => {
  getter.mockResolvedValue("token-a");
  render("subject-a");
  await vi.waitFor(() => expect(ready).toBe(true));
  getter.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        resolveToken = resolve;
      }),
  );
  attributeClientAuthEvent(event);
  setDiagnosticAccessTokenProvider(null);
  attributeClientAuthEvent(event);
  resolveToken("token-a");
  root.unmount();
  root = createRoot(container);
  getter.mockResolvedValue("token-a");
  render("subject-a");
  await vi.waitFor(() => expect(getter).toHaveBeenCalledTimes(3));
  expect(fetchMock).not.toHaveBeenCalled();
});
