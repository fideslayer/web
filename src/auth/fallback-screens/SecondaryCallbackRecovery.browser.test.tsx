import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { restoreAuthRedirectPath } from "../auth-redirect";
import {
  assistantDenialError,
  claimAssistantBootstrap,
} from "../assistant-auth/assistant-bootstrap";
import {
  CallbackFixture,
  observed,
  returnTo,
  seedApiSession,
  transaction,
  transactionKey,
} from "./secondary-callback-fixture";

vi.mock("../auth-redirect", () => ({ restoreAuthRedirectPath: vi.fn() }));
let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
const originalUrl = location.href;
beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  vi.mocked(restoreAuthRedirectPath).mockReset();
  seedApiSession();
  sessionStorage.setItem(transactionKey, JSON.stringify(transaction));
  history.replaceState(
    null,
    "",
    "?error=access_denied&state=sdk-generated-state",
  );
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  root.unmount();
  container.remove();
  sessionStorage.clear();
  localStorage.clear();
  history.replaceState(null, "", originalUrl);
  vi.restoreAllMocks();
});
function render() {
  root.render(
    <StrictMode>
      <CallbackFixture />
    </StrictMode>,
  );
}

test("real Auth0Provider denial restores API workspace and retains assistant reconnect on reload", async () => {
  render();
  await vi.waitFor(() =>
    expect(restoreAuthRedirectPath).toHaveBeenCalledExactlyOnceWith(
      transaction.appState,
    ),
  );
  expect(sessionStorage.getItem(transactionKey)).toBeNull();
  expect(assistantDenialError("user-a", "mcp-regression")?.error).toBe(
    "access_denied",
  );
  root.unmount();
  history.replaceState(null, "", returnTo);
  root = createRoot(container);
  render();
  await vi.waitFor(() => {
    expect(observed.isAuthenticated).toBe(true);
    expect(observed.error).toBeUndefined();
  });
  expect(observed.error).toBeUndefined();
  expect(await observed.getAccessTokenSilently()).toBe("api-token");
  const consent = { error: "consent_required" };
  expect(claimAssistantBootstrap(consent, "user-a", "mcp-regression")).toBe(
    false,
  );
  expect(restoreAuthRedirectPath).toHaveBeenCalledTimes(1);
});

test.each([
  ["primary denial", { ...transaction, appState: { returnTo } }],
  ["wrong state", { ...transaction, state: "different-state" }],
  ["missing PKCE", { ...transaction, code_verifier: "" }],
  ["wrong audience", { ...transaction, audience: "other" }],
  ["missing transaction", null],
])("does not recover %s through the real provider", async (_name, stored) => {
  if (stored) sessionStorage.setItem(transactionKey, JSON.stringify(stored));
  else sessionStorage.removeItem(transactionKey);
  render();
  await vi.waitFor(() => expect(observed.error).toBeDefined());
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(restoreAuthRedirectPath).not.toHaveBeenCalled();
  expect(observed.isAuthenticated).toBe(false);
});

test("does not suppress primary callback token/PKCE errors", async () => {
  history.replaceState(null, "", "?code=fixture-code&state=wrong-state");
  render();
  await vi.waitFor(() => expect(observed.error).toBeDefined());
  expect(restoreAuthRedirectPath).not.toHaveBeenCalled();
});

test("storage read failure cannot trigger recovery or a redirect loop", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("unavailable");
  });
  render();
  await vi.waitFor(() => expect(observed.error).toBeDefined());
  expect(restoreAuthRedirectPath).not.toHaveBeenCalled();
});
