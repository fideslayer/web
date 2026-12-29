import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
beforeEach(() => {
  vi.stubGlobal("window", { __AUTH_SERVICE_BASE_URL__: "https://auth.test" });
});

afterEach(() => {
  vi.resetModules();
  vi.unstubAllGlobals();
});

function tokenResponse(audience: string, expiresIn = 600) {
  return Response.json({
    access_token: "token-ws-a",
    audience,
    expires_in: expiresIn,
    workspace_id: "ws-a",
  });
}

describe("registry access edge cases", () => {
  it("uses the same-origin registry proxy without a token when there is no user token provider", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const access = await import("./registry-access");
    access.setRegistryUserTokenProvider(null);
    access.setActiveRegistryWorkspace("development");

    expect(await access.getRegistryAccess()).toEqual({
      baseUrl: "",
      token: null,
      workspaceId: null,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([0, -5, Number.NaN])(
    "rejects an invalid token lifetime (%s) instead of caching it",
    async (expiresIn) => {
      const fetchMock = vi.fn(async () =>
        tokenResponse("https://a.registry.example", expiresIn),
      );
      vi.stubGlobal("fetch", fetchMock);
      const access = await import("./registry-access");
      access.setRegistryUserTokenProvider(async () => "user-token");
      access.setActiveRegistryWorkspace("ws-a");

      await expect(access.getRegistryAccess()).rejects.toThrow(
        "Invalid access lifetime",
      );
    },
  );

  it.each(["not a url", "/relative", "javascript:alert(1)", "ftp://x.example"])(
    "rejects the audience %s as a registry origin",
    async (audience) => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => tokenResponse(audience)),
      );
      const access = await import("./registry-access");
      access.setRegistryUserTokenProvider(async () => "user-token");
      access.setActiveRegistryWorkspace("ws-a");

      await expect(access.getRegistryAccess()).rejects.toThrow(
        "invalid registry URL",
      );
    },
  );
});
