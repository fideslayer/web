import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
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

  it("fails waiting and later calls when the list is unavailable or stalls", async () => {
    vi.useFakeTimers();
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");

    const stalled = expect(access.getRegistryAccess()).rejects.toThrow(
      "Select a workspace",
    );
    await vi.advanceTimersByTimeAsync(10_000);
    await stalled;
    await expect(access.getRegistryAccess()).rejects.toThrow(
      "Select a workspace",
    );
    vi.useRealTimers();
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
