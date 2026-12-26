import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

describe("registry access token provider reset", () => {
  it("drops the cached token when the token provider is cleared", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      Response.json({
        access_token: "token-ws-a",
        audience: "https://a.registry.example",
        expires_in: 600,
        workspace_id: "ws-a",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(
      vi.fn().mockResolvedValue("user-token"),
    );
    access.setActiveRegistryWorkspace("ws-a");
    expect(await access.getRegistryAccess()).toMatchObject({
      token: "token-ws-a",
    });
    expect(access.currentRegistryAccess()).not.toBeNull();

    access.setRegistryUserTokenProvider(null);

    expect(access.currentRegistryAccess()).toBeNull();
    expect(await access.getRegistryAccess()).toEqual({
      baseUrl: "",
      token: null,
      workspaceId: null,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
