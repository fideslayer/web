import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  // The sign-in service origin must be configured, or the client fails closed.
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

  it("returns no cached access before a mint, or inside the refresh margin", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({
          access_token: "token-ws-a",
          audience: "https://a.registry.example",
          expires_in: 30,
          workspace_id: "ws-a",
        }),
      ),
    );
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");
    access.setActiveRegistryWorkspace("ws-a");

    expect(access.currentRegistryAccess()).toBeNull();
    await access.getRegistryAccess();
    // expires_in 30 is inside the 60 second refresh margin, so the cache is not offered.
    expect(access.currentRegistryAccess()).toBeNull();
  });

  it("offers the cached access and drops it after a workspace switch", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => tokenResponse("ws-a", "https://a.registry.example")),
    );
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(async () => "user-token");
    access.setActiveRegistryWorkspace("ws-a");
    await access.getRegistryAccess();

    expect(access.currentRegistryAccess()).toMatchObject({
      token: "token-ws-a",
    });
    access.setActiveRegistryWorkspace("ws-b");
    expect(access.currentRegistryAccess()).toBeNull();
  });

  it("refuses to mint without a workspace or a signed-in user", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./registry-access");

    access.setRegistryUserTokenProvider(async () => "user-token");
    await expect(access.getRegistryAccess()).rejects.toThrow(
      "Select a workspace",
    );

    access.setRegistryUserTokenProvider(async () => null);
    access.setActiveRegistryWorkspace("ws-a");
    await expect(access.getRegistryAccess()).rejects.toThrow("Sign in");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
