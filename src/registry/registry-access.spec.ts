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

describe("registry access", () => {
  it("caches the scoped token per workspace and refetches after a workspace switch", async () => {
    const fetchMock = vi.fn(async (input: Request | string) => {
      const url = typeof input === "string" ? input : input.url;
      return tokenResponse(
        url.includes("/ws-a/") ? "ws-a" : "ws-b",
        url.includes("/ws-a/")
          ? "https://a.registry.example"
          : "https://b.registry.example",
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");

    access.setActiveRegistryWorkspace("ws-a");
    expect(await access.getRegistryAccess()).toMatchObject({
      baseUrl: "https://a.registry.example",
      token: "token-ws-a",
    });
    await access.getRegistryAccess();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    access.setActiveRegistryWorkspace("ws-b");
    expect(await access.getRegistryAccess()).toMatchObject({
      baseUrl: "https://b.registry.example",
      token: "token-ws-b",
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shares one token request between concurrent calls", async () => {
    const fetchMock = vi.fn(async () =>
      tokenResponse("ws-a", "https://a.registry.example"),
    );
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");
    access.setActiveRegistryWorkspace("ws-a");

    await Promise.all([
      access.getRegistryAccess(),
      access.getRegistryAccess(),
      access.getRegistryAccess(),
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not cache a token requested before the user changed", async () => {
    let release: (() => void) | undefined;
    const fetchMock = vi.fn(async () => {
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return tokenResponse("ws-a", "https://a.registry.example");
    });
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-one");
    access.setActiveRegistryWorkspace("ws-a");

    const stale = access.getRegistryAccess();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    access.setRegistryUserTokenProvider(async () => "user-two");
    release?.();
    await stale;

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const next = access.getRegistryAccess();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    release?.();
    await next;
  });

  it("waits for the workspace instead of failing an early request", async () => {
    const fetchMock = vi.fn(async () =>
      tokenResponse("ws-a", "https://a.registry.example"),
    );
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");

    const early = access.getRegistryAccess();
    access.setActiveRegistryWorkspace("ws-a");

    expect(await early).toMatchObject({ token: "token-ws-a" });
  });

  it("reports a timeout when the workspace list never loads", async () => {
    vi.useFakeTimers();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");

    const refused = expect(access.getRegistryAccess()).rejects.toMatchObject({
      kind: "workspaceWaitTimeout",
    });
    await vi.advanceTimersByTimeAsync(10_000);
    await refused;
    expect(warn).toHaveBeenCalledOnce();
  });

  it("fails at once when no workspace can arrive", async () => {
    const access = await import("./registry-access");
    const wait = await import("./registry-workspace-wait");
    access.setRegistryUserTokenProvider(async () => "user-token");

    const waiting = expect(access.getRegistryAccess()).rejects.toMatchObject({
      kind: "noWorkspace",
    });
    wait.setRegistryWorkspaceUnavailable(true);
    await waiting;
  });

  it("refuses a token issued for another workspace", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        tokenResponse("ws-other", "https://a.registry.example"),
      ),
    );
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");
    access.setActiveRegistryWorkspace("ws-a");

    await expect(access.getRegistryAccess()).rejects.toThrow(
      "another workspace",
    );
  });
});
