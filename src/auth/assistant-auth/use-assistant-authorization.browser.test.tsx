import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { userFacingAgentEnabled } from "../../agent/agentRuntime";
import { useAssistantAuthorization } from "./use-assistant-authorization";

vi.mock("../config/authConfig", () => ({
  authProviderKind: "auth0",
  auth0Config: { agentMcpAudience: "https://mcp.example.test" },
  auth0RedirectUri: "https://app.example.test/auth/callback",
  auth0AuthorizationScope: "openid profile email offline_access",
  assistantAuthorizationScope: "fideslayer:read fideslayer:write",
}));

const consent = Object.assign(new Error("Consent required"), {
  error: "consent_required",
});
const login = vi.fn<() => Promise<void>>();
let container: HTMLDivElement;
let root: ReturnType<typeof createRoot>;
let observedError: Error | null;

function Probe(props: {
  request?: number;
  enabled?: boolean;
  error?: Error | null;
}) {
  observedError = useAssistantAuthorization({
    enabled: props.enabled ?? true,
    error: props.error === undefined ? consent : props.error,
    userId: "test-subject",
    reconnectRequestId: props.request ?? 0,
    returnTo: "/systems?view=list",
    loginWithRedirect: login,
  });
  return null;
}

function render(props: Parameters<typeof Probe>[0] = {}) {
  root.render(
    <StrictMode>
      <Probe {...props} />
    </StrictMode>,
  );
}

beforeEach(() => {
  sessionStorage.clear();
  login.mockReset().mockRejectedValue(new Error("redirect unavailable"));
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  observedError = null;
});
afterEach(() => {
  root.unmount();
  container.remove();
  vi.restoreAllMocks();
});

test.skipIf(userFacingAgentEnabled)(
  "makes no login call while disabled",
  async () => {
    render();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(login).not.toHaveBeenCalled();
  },
);

// The assistant consent flow only runs while userFacingAgentEnabled is true.
describe.skipIf(!userFacingAgentEnabled)("assistant consent flow", () => {
  test("automatically requests MCP consent once under StrictMode without forcing email login", async () => {
    render();
    await vi.waitFor(() => expect(observedError).toBeInstanceOf(Error));
    expect(login).toHaveBeenCalledExactlyOnceWith({
      appState: {
        returnTo: "/systems?view=list",
        assistantAuthorization: true,
      },
      authorizationParams: {
        audience: "https://mcp.example.test",
        redirect_uri: "https://app.example.test/auth/callback",
        scope:
          "openid profile email offline_access fideslayer:read fideslayer:write",
      },
    });
    root.unmount();
    root = createRoot(container);
    render();
    await vi.waitFor(() => expect(observedError).toBeNull());
    expect(login).toHaveBeenCalledTimes(1);
  });

  test("permits explicit retry after rejection and clears stale recovery errors", async () => {
    render();
    await vi.waitFor(() =>
      expect(observedError?.message).toBe("Assistant authorization failed"),
    );
    login.mockImplementation(() => new Promise(() => undefined));
    render({ request: 1 });
    await vi.waitFor(() => expect(login).toHaveBeenCalledTimes(2));
    expect(observedError).toBeNull();
    render({ request: 2 });
    render({ error: null });
    await vi.waitFor(() => expect(observedError).toBeNull());
    expect(login).toHaveBeenCalledTimes(2);
  });

  test("does not bootstrap during a denial callback or repeat after persisted callback state", async () => {
    render();
    await vi.waitFor(() => expect(observedError).toBeInstanceOf(Error));
    root.unmount();
    root = createRoot(container);
    render({
      enabled: false,
      error: Object.assign(new Error("Denied"), { error: "access_denied" }),
    });
    await vi.waitFor(() => expect(observedError).toBeNull());
    render();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(login).toHaveBeenCalledTimes(1);
  });

  test("storage failure leaves automatic recovery disabled but manual retry available", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("Storage unavailable");
    });
    render();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(login).not.toHaveBeenCalled();
    render({ request: 1 });
    await vi.waitFor(() => expect(login).toHaveBeenCalledTimes(1));
  });

  test("does not replay a previous manual request after remount", async () => {
    render({ request: 4, error: new Error("Network unavailable") });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(login).not.toHaveBeenCalled();
    render({ request: 5, error: new Error("Network unavailable") });
    await vi.waitFor(() => expect(login).toHaveBeenCalledTimes(1));
  });
});
