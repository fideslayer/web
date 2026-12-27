import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
  vi.useRealTimers();
  vi.resetModules();
  vi.unstubAllGlobals();
});

function tokenResponse(workspaceId: string, audience: string) {
  return Response.json({
    access_token: `token-${workspaceId}`,
    audience,
    expires_in: 600,
    workspace_id: workspaceId,
  });
}

describe("registry access waits", () => {
  it("shares one wait deadline between waiting calls", async () => {
    vi.useFakeTimers();
    const access = await import("../registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");

    const calls = [1, 2, 3].map(() =>
      expect(access.getRegistryAccess()).rejects.toThrow("Select a workspace"),
    );
    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(10_000);
    await Promise.all(calls);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("fails at once when the list loaded without a selected workspace", async () => {
    vi.useFakeTimers();
    const access = await import("../registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");

    const waiting = expect(access.getRegistryAccess()).rejects.toMatchObject({
      code: "no-workspace",
    });
    access.setRegistryWorkspaceListState("ready");
    await waiting;
    expect(vi.getTimerCount()).toBe(0);
    await expect(access.getRegistryAccess()).rejects.toMatchObject({
      code: "no-workspace",
    });
  });

  it("fails at once with the sign-in code when the list is unauthorized", async () => {
    vi.useFakeTimers();
    const access = await import("../registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");
    access.setRegistryWorkspaceListState("unauthorized");

    await expect(access.getRegistryAccess()).rejects.toMatchObject({
      code: "workspace-list-unauthorized",
    });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("ends a stalled wait when the workspace is selected and waits again afterwards", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => tokenResponse("ws-a", "https://a.registry.example")),
    );
    const access = await import("../registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");
    const stalled = expect(access.getRegistryAccess()).rejects.toMatchObject({
      code: "workspace-wait-timeout",
    });
    await vi.advanceTimersByTimeAsync(10_000);
    await stalled;

    access.setActiveRegistryWorkspace("ws-a");
    expect(await access.getRegistryAccess()).toMatchObject({
      token: "token-ws-a",
    });
  });

  it("clears an expired wait when the user changes, so the new session waits again", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => tokenResponse("ws-a", "https://a.registry.example")),
    );
    const access = await import("../registry-access");
    access.setRegistryUserTokenProvider(async () => "user-one");
    const stalled = expect(access.getRegistryAccess()).rejects.toThrow();
    await vi.advanceTimersByTimeAsync(10_000);
    await stalled;

    access.setRegistryUserTokenProvider(async () => "user-two");
    const waiting = access.getRegistryAccess();
    access.setActiveRegistryWorkspace("ws-a");
    expect(await waiting).toMatchObject({ token: "token-ws-a" });
  });

  it("ends a wait when the user is cleared and uses the same-origin proxy", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("../registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");

    const waiting = access.getRegistryAccess();
    access.setRegistryUserTokenProvider(null);

    expect(await waiting).toMatchObject({ baseUrl: "", token: null });
    expect(vi.getTimerCount()).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stops waiting for a cancelled call and holds no timer for it", async () => {
    vi.useFakeTimers();
    const access = await import("../registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");
    const controller = new AbortController();

    const cancelled = access.getRegistryAccess({ signal: controller.signal });
    expect(vi.getTimerCount()).toBe(1);
    controller.abort();

    await expect(cancelled).rejects.toMatchObject({ name: "AbortError" });
    expect(vi.getTimerCount()).toBe(0);
  });
});
